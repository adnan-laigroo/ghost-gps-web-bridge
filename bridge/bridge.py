"""Ghost GPS local bridge: loopback-only browser API to iOS dev-service adapter.

This bridge controls only devices visible to this PC through the existing
pymobiledevice3 developer-simulation adapter. It is not a system GPS override.
"""
from __future__ import annotations

import json
import math
import os
import secrets
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

if __name__ == "__main__" and sys.argv[1:2] == ["--bundle-smoke-check"]:
    import pykdebugparser  # noqa: F401
    import pytun_pmd3  # noqa: F401
    print("Windows bridge runtime loaded")
    raise SystemExit(0)

if __name__ == "__main__" and sys.argv[1:2] == ["--pmd-cli"]:
    sys.argv.pop(1)
    from pymobiledevice3.__main__ import main as pmd_main
    raise SystemExit(pmd_main())

if __name__ == "__main__" and sys.argv[1:2] == ["--pmd-location-cli"]:
    # Keep the DVT channel alive and accept live target changes from the parent.
    sys.argv.pop(1)
    import asyncio
    from pymobiledevice3.cli.developer.dvt import simulate_location as location_cli
    from pymobiledevice3.services.dvt.instruments.location_simulation import LocationSimulation
    original_set = LocationSimulation.set
    active = {"service": None, "latitude": None, "longitude": None}

    async def record_set(self, latitude, longitude):
        await original_set(self, latitude, longitude)
        active.update(service=self, latitude=latitude, longitude=longitude)

    async def keep_location_until_stopped():
        if active["service"] is not None:
            print(
                f"GhostGPSBridge location session ready: {active['latitude']}, {active['longitude']}",
                flush=True,
            )
        waiter = asyncio.create_task(asyncio.to_thread(sys.stdin.readline))
        while True:
            done, _ = await asyncio.wait({waiter}, timeout=1.5)
            if waiter in done:
                line = waiter.result()
                if not line or not line.strip():
                    return
                try:
                    command = json.loads(line)
                    if command.get("action") == "set" and active["service"] is not None:
                        lat, lon = float(command["latitude"]), float(command["longitude"])
                        await original_set(active["service"], lat, lon)
                        active.update(latitude=lat, longitude=lon)
                except (ValueError, TypeError, json.JSONDecodeError):
                    print("Ignored invalid location update.", flush=True)
                waiter = asyncio.create_task(asyncio.to_thread(sys.stdin.readline))
            elif active["service"] is not None:
                await original_set(active["service"], active["latitude"], active["longitude"])

    LocationSimulation.set = record_set
    location_cli.OSUTILS.wait_return = keep_location_until_stopped
    from pymobiledevice3.__main__ import main as pmd_main
    raise SystemExit(pmd_main())

from physical_device_manager import PhysicalDeviceManager

ALLOWED = {"discover", "set_target", "apply_start", "start", "stop_restore", "play_route", "pause_route", "joystick"}

ALLOWED_ORIGINS = {
    "https://adnan-laigroo.github.io",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}


def alias_file() -> Path:
    root = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "GhostGPSBridge"
    root.mkdir(parents=True, exist_ok=True)
    return root / "device-aliases.json"


def device_aliases() -> dict[str, str]:
    try:
        value = json.loads(alias_file().read_text(encoding="utf-8"))
        return value if isinstance(value, dict) else {}
    except (OSError, ValueError):
        return {}


aliases = device_aliases()
route_lock = threading.RLock()
route_workers: dict[str, tuple[threading.Event, threading.Thread]] = {}


def alias_for(udid: str) -> str:
    if udid not in aliases:
        aliases[udid] = str(uuid.uuid4())
        alias_file().write_text(json.dumps(aliases, indent=2), encoding="utf-8")
    return aliases[udid]


manager = PhysicalDeviceManager()
command_lock = threading.RLock()
bridge_token = ""


def local_devices():
    rows = []
    for device in manager.list_devices():
        actual_id = str(device.get("id", ""))
        safe_id = alias_for(actual_id) if actual_id else ""
        if safe_id:
            rows.append({
                "id": safe_id, "name": str(device.get("name", "iPhone"))[:80],
                "model": str(device.get("model", "iPhone"))[:80], "iosVersion": str(device.get("ios_version", ""))[:24],
                "transport": str(device.get("transport", ""))[:24], "connectionStatus": device.get("connection_status", "disconnected"),
                "pairingStatus": device.get("pairing_status", "unknown"), "simulationStatus": device.get("simulation_status", "stopped"),
                "latitude": device.get("latitude"), "longitude": device.get("longitude"),
                "locationLabel": str(device.get("location_label", ""))[:80], "error": str(device.get("error") or "")[:240],
                "lastSeen": int(time.time() * 1000),
            })
    return rows


def execute_command(command: dict):
    kind = command.get("type")
    device_alias = command.get("deviceId")
    device_id = next((udid for udid, alias in aliases.items() if alias == device_alias), None)
    payload = command.get("payload") if isinstance(command.get("payload"), dict) else {}
    if kind not in ALLOWED:
        raise ValueError("Unsupported bridge command.")
    with command_lock:
        if kind == "discover":
            manager.discover()
        elif not device_id:
            raise ValueError("Unknown device. Discover the iPhones again.")
        elif kind == "set_target":
            stop_route(device_id)
            manager.set_location(device_id, payload.get("latitude"), payload.get("longitude"), payload.get("label"))
        elif kind == "apply_start":
            stop_route(device_id)
            manager.set_location(device_id, payload.get("latitude"), payload.get("longitude"), payload.get("label"))
            device = manager.set_session(device_id, True)
            return {"state": device.get("simulation_status", "starting"), "message": "Target applied; location simulation is starting."}
        elif kind == "start":
            stop_route(device_id)
            device = manager.set_session(device_id, True)
            return {"state": device.get("simulation_status", "starting"), "message": "Location simulation is starting."}
        elif kind == "stop_restore":
            stop_route(device_id)
            manager.set_session(device_id, False)
        elif kind == "play_route":
            start_route(device_id, payload)
        elif kind == "pause_route":
            stop_route(device_id)
        elif kind == "joystick":
            move_joystick(device_id, payload)
    return {"state": "completed", "message": "Command completed by the local device adapter."}


class LocalBridgeHandler(BaseHTTPRequestHandler):
    server_version = "GhostGPSBridge/0.2"

    def _origin_ok(self):
        return self.headers.get("Origin", "") in ALLOWED_ORIGINS

    def _send(self, status: int, value: dict):
        body = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if self._origin_ok():
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Bridge-Token")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        if not self._origin_ok():
            self._send(403, {"error": "This website is not allowed to connect to the local bridge."})
            return
        self._send(200, {})

    def _authorized(self):
        if not self._origin_ok():
            self._send(403, {"error": "This website is not allowed to connect to the local bridge."})
            return False
        if not secrets.compare_digest(self.headers.get("X-Bridge-Token", ""), bridge_token):
            self._send(401, {"error": "Pairing code is incorrect. Check the Windows bridge window."})
            return False
        return True

    def do_GET(self):
        if urlparse(self.path).path != "/api/state":
            self._send(404, {"error": "Not found."})
        elif self._authorized():
            self._send(200, {"online": True, "devices": local_devices()})

    def do_POST(self):
        if urlparse(self.path).path != "/api/command":
            self._send(404, {"error": "Not found."})
            return
        if not self._authorized():
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > 32_000:
                raise ValueError("Invalid command size.")
            command = json.loads(self.rfile.read(length))
            if not isinstance(command, dict):
                raise ValueError("Invalid command payload.")
            result = execute_command(command)
            self._send(200, result)
        except (ValueError, TypeError, json.JSONDecodeError) as exc:
            self._send(400, {"error": str(exc)[:240]})
        except Exception as exc:
            self._send(500, {"error": str(exc)[:240] or "The bridge command failed."})

    def log_message(self, format, *args):
        print("Local API: " + format % args)


def start_local_server():
    server = ThreadingHTTPServer(("127.0.0.1", 8765), LocalBridgeHandler)
    server.daemon_threads = True
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def stop_route(udid: str):
    with route_lock:
        worker = route_workers.pop(udid, None)
    if worker:
        event, thread = worker
        event.set()
        thread.join(timeout=2)


def start_route(udid: str, payload: dict):
    raw_points = payload.get("waypoints")
    duration = payload.get("durationSeconds", 30)
    if not isinstance(raw_points, list) or not 2 <= len(raw_points) <= 50:
        raise ValueError("A route must contain between 2 and 50 waypoints.")
    try:
        duration = float(duration)
    except (TypeError, ValueError):
        raise ValueError("Route duration must be a number of seconds.")
    if not 1 <= duration <= 3600:
        raise ValueError("Route duration must be from 1 to 3600 seconds.")
    points = [manager._validate_location(point["latitude"], point["longitude"]) for point in raw_points if isinstance(point, dict)]
    if len(points) != len(raw_points):
        raise ValueError("Each route waypoint needs latitude and longitude.")
    stop_route(udid)
    current = next((device for device in manager.list_devices() if device.get("id") == udid), None)
    if not current:
        raise ValueError("Discover the selected iPhone again before route playback.")
    manager.set_location(udid, *points[0], "Route start")
    if current.get("simulation_status") != "running":
        manager.set_session(udid, True)
    stop_event = threading.Event()
    thread = threading.Thread(target=run_route, args=(udid, points, duration, stop_event), daemon=True)
    with route_lock:
        route_workers[udid] = (stop_event, thread)
    thread.start()


def run_route(udid: str, points: list[tuple[float, float]], duration: float, stop_event: threading.Event):
    started = time.monotonic()
    try:
        while not stop_event.is_set():
            fraction = min(1.0, (time.monotonic() - started) / duration)
            segment_position = fraction * (len(points) - 1)
            index = min(len(points) - 2, int(segment_position))
            local_fraction = segment_position - index if fraction < 1 else 1.0
            lat = points[index][0] + (points[index + 1][0] - points[index][0]) * local_fraction
            lon = points[index][1] + (points[index + 1][1] - points[index][1]) * local_fraction
            manager.set_location(udid, lat, lon, "Route playback")
            if fraction >= 1:
                break
            stop_event.wait(1.0)
    except Exception as exc:
        print(f"Route ended for local device: {exc}", file=sys.stderr)
    finally:
        with route_lock:
            current = route_workers.get(udid)
            if current and current[0] is stop_event:
                route_workers.pop(udid, None)


def move_joystick(udid: str, payload: dict):
    directions = {"north": (1, 0), "south": (-1, 0), "east": (0, 1), "west": (0, -1)}
    direction = payload.get("direction")
    if direction not in directions:
        raise ValueError("Joystick direction must be north, south, east, or west.")
    try:
        meters = float(payload.get("stepMeters", 10))
    except (TypeError, ValueError):
        raise ValueError("Joystick step must be a number of meters.")
    if not 1 <= meters <= 1000:
        raise ValueError("Joystick step must be from 1 to 1000 meters.")
    device = next((item for item in manager.list_devices() if item.get("id") == udid), None)
    if not device or device.get("latitude") is None or device.get("longitude") is None:
        raise ValueError("Apply a target before using the joystick.")
    stop_route(udid)
    north, east = directions[direction]
    latitude = float(device["latitude"]) + north * meters / 111_320
    scale = max(0.01, math.cos(math.radians(latitude)))
    longitude = float(device["longitude"]) + east * meters / (111_320 * scale)
    lat, lon = manager._validate_location(latitude, longitude)
    manager.set_location(udid, lat, lon, "Joystick")


def main():
    global bridge_token
    bridge_token = secrets.token_urlsafe(32)
    try:
        manager.discover()
    except Exception as exc:
        print(f"Initial iPhone discovery warning: {exc}", file=sys.stderr)
    try:
        server = start_local_server()
    except OSError as exc:
        raise SystemExit(f"Could not start local bridge on 127.0.0.1:8765: {exc}")
    print("Ghost GPS local bridge is ready.")
    print("Open the dashboard on this PC and enter this one-time pairing code:")
    print(f"\n{bridge_token}\n")
    print("Bridge API: http://127.0.0.1:8765 (local PC only). Keep this window open.")
    try:
        while True:
            try:
                time.sleep(1)
            except KeyboardInterrupt:
                raise
    except KeyboardInterrupt:
        print("Stopping sessions and restoring connected devices…")
    finally:
        server.shutdown()
        manager.shutdown()


if __name__ == "__main__":
    main()
