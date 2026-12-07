"""Ghost GPS local bridge: authenticated Firebase inbox to iOS dev-service adapter.

This bridge controls only devices visible to this PC through the existing
pymobiledevice3 developer-simulation adapter. It is not a system GPS override.
"""
from __future__ import annotations

import getpass
import json
import math
import os
import sys
import threading
import time
import uuid
from pathlib import Path

if __name__ == "__main__" and sys.argv[1:2] == ["--bundle-smoke-check"]:
    import keyring  # noqa: F401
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

import keyring
import requests

from physical_device_manager import PhysicalDeviceManager

AUTH_BASE = "https://identitytoolkit.googleapis.com/v1"
SECURE_TOKEN = "https://securetoken.googleapis.com/v1/token"
ALLOWED = {"discover", "set_target", "start", "stop_restore", "play_route", "pause_route", "joystick"}
COMMAND_TTL_MS = 60_000


class FirebaseBridge:
    def __init__(self, api_key: str, database_url: str, email: str, password: str | None = None):
        self.api_key = api_key
        self.database_url = database_url.rstrip("/")
        self.email = email.strip().lower()
        self.uid = ""
        self.id_token = ""
        self.refresh_token = keyring.get_password("GhostGPSBridge", f"refresh:{self.email}")
        if not self.refresh_token:
            if not password:
                password = getpass.getpass("Firebase password (stored in Windows Credential Manager): ")
            response = requests.post(
                f"{AUTH_BASE}/accounts:signInWithPassword",
                params={"key": api_key},
                json={"email": self.email, "password": password, "returnSecureToken": True},
                timeout=20,
            )
            response.raise_for_status()
            auth = response.json()
            self.uid = auth["localId"]
            self.refresh_token = auth["refreshToken"]
            keyring.set_password("GhostGPSBridge", f"refresh:{self.email}", self.refresh_token)
            self.id_token = auth["idToken"]
        else:
            self._refresh()

    def _refresh(self):
        response = requests.post(SECURE_TOKEN, params={"key": self.api_key},
                                 data={"grant_type": "refresh_token", "refresh_token": self.refresh_token}, timeout=20)
        response.raise_for_status()
        auth = response.json()
        self.id_token = auth["id_token"]
        self.refresh_token = auth["refresh_token"]
        self.uid = auth["user_id"]
        keyring.set_password("GhostGPSBridge", f"refresh:{self.email}", self.refresh_token)

    def url(self, relative: str) -> str:
        return f"{self.database_url}/users/{self.uid}/bridges/{bridge_id()}/{relative}.json"

    def request(self, method: str, relative: str, data=None, timeout=15):
        response = requests.request(method, self.url(relative), params={"auth": self.id_token}, json=data, timeout=timeout)
        if response.status_code == 401:
            self._refresh()
            response = requests.request(method, self.url(relative), params={"auth": self.id_token}, json=data, timeout=timeout)
        response.raise_for_status()
        return response.json() if response.content else None

    def listen(self):
        url = self.url("commands")
        with requests.get(url, params={"auth": self.id_token}, headers={"Accept": "text/event-stream"},
                          stream=True, timeout=(20, None)) as response:
            if response.status_code == 401:
                self._refresh()
                return
            response.raise_for_status()
            event = ""
            data = []
            for line in response.iter_lines(decode_unicode=True):
                if line is None:
                    continue
                if line == "":
                    if event in {"put", "patch"} and data:
                        try:
                            payload = json.loads("\n".join(data))
                            commands = payload.get("data") or {}
                            if isinstance(commands, dict):
                                for command_id, command in commands.items():
                                    if isinstance(command, dict):
                                        handle_command(self, command_id, command)
                        except (ValueError, TypeError):
                            pass
                    event, data = "", []
                elif line.startswith("event:"):
                    event = line[6:].strip()
                elif line.startswith("data:"):
                    data.append(line[5:].strip())
                if event == "keep-alive":
                    self.request("PATCH", "presence", {"online": True, "lastSeen": int(time.time() * 1000)})


def bridge_id() -> str:
    root = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "GhostGPSBridge"
    root.mkdir(parents=True, exist_ok=True)
    path = root / "bridge-id"
    if not path.exists():
        path.write_text(str(uuid.uuid4()), encoding="utf-8")
    return path.read_text(encoding="utf-8").strip()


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
client: FirebaseBridge | None = None


def handle_command(firebase: FirebaseBridge, command_id: str, command: dict):
    now = int(time.time() * 1000)
    kind = command.get("type")
    device_alias = command.get("deviceId")
    device_id = next((udid for udid, alias in aliases.items() if alias == device_alias), None)
    payload = command.get("payload") if isinstance(command.get("payload"), dict) else {}
    if command_id != command.get("commandId") or kind not in ALLOWED:
        result(firebase, command_id, "failed", "Invalid command envelope.")
        return
    if not isinstance(command.get("expiresAt"), (int, float)) or command["expiresAt"] < now or command["expiresAt"] > now + COMMAND_TTL_MS + 15_000:
        result(firebase, command_id, "expired", "Command expired or had an invalid expiry.")
        firebase.request("DELETE", f"commands/{command_id}")
        return
    try:
        result(firebase, command_id, "running", "Accepted by the local bridge.")
        if kind == "discover":
            devices = manager.discover()
            publish_devices(firebase, devices)
        elif not device_id:
            raise ValueError("Unknown device alias. Discover the fleet again.")
        elif kind == "set_target":
            stop_route(device_id)
            manager.set_location(device_id, payload.get("latitude"), payload.get("longitude"), payload.get("label"))
            publish_devices(firebase, manager.list_devices())
        elif kind == "start":
            stop_route(device_id)
            manager.set_session(device_id, True)
            publish_devices(firebase, manager.list_devices())
        elif kind == "stop_restore":
            stop_route(device_id)
            manager.set_session(device_id, False)
            publish_devices(firebase, manager.list_devices())
        elif kind == "play_route":
            start_route(device_id, payload)
        elif kind == "pause_route":
            stop_route(device_id)
        elif kind == "joystick":
            move_joystick(device_id, payload)
            publish_devices(firebase, manager.list_devices())
        result(firebase, command_id, "completed", "Command completed by the local device adapter.")
    except Exception as exc:
        result(firebase, command_id, "failed", str(exc)[:240])
    finally:
        try:
            firebase.request("DELETE", f"commands/{command_id}")
        except requests.RequestException as exc:
            print(f"Could not acknowledge/delete {command_id}: {exc}", file=sys.stderr)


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


def result(firebase: FirebaseBridge, command_id: str, state: str, message: str):
    firebase.request("PUT", f"results/{command_id}", {"state": state, "message": message[:240], "updatedAt": int(time.time() * 1000)})


def publish_devices(firebase: FirebaseBridge, devices: list[dict]):
    rows = {}
    for device in devices:
        actual_id = str(device.get("id", ""))
        safe_id = alias_for(actual_id) if actual_id else ""
        if safe_id:
            rows[safe_id] = {
                "id": safe_id, "name": str(device.get("name", "iPhone"))[:80],
                "model": str(device.get("model", "iPhone"))[:80], "iosVersion": str(device.get("ios_version", ""))[:24],
                "transport": str(device.get("transport", ""))[:24], "connectionStatus": device.get("connection_status", "disconnected"),
                "pairingStatus": device.get("pairing_status", "unknown"), "simulationStatus": device.get("simulation_status", "stopped"),
                "latitude": device.get("latitude"), "longitude": device.get("longitude"),
                "locationLabel": str(device.get("location_label", ""))[:80], "error": str(device.get("error") or "")[:240],
                "lastSeen": int(time.time() * 1000),
            }
    firebase.request("PUT", "devices", rows)


def main():
    global client
    api_key = os.environ.get("FIREBASE_API_KEY")
    database_url = os.environ.get("FIREBASE_DATABASE_URL")
    email = os.environ.get("GHOSTGPS_EMAIL") or input("Firebase account email: ").strip()
    if not api_key or not database_url:
        raise SystemExit("Set FIREBASE_API_KEY and FIREBASE_DATABASE_URL from your Firebase project first.")
    client = FirebaseBridge(api_key, database_url, email, os.environ.get("GHOSTGPS_PASSWORD"))
    print("Ghost GPS bridge connected. Keep this program running. Press Ctrl+C to stop and restore devices.")
    try:
        while True:
            discovered = manager.discover()
            publish_devices(client, discovered)
            client.request("PUT", "presence", {"online": True, "bridgeId": bridge_id(), "appVersion": "0.1.0", "lastSeen": int(time.time() * 1000)})
            try:
                client.listen()
            except requests.RequestException as exc:
                print(f"Cloud connection lost; retrying: {exc}", file=sys.stderr)
                client._refresh()
                time.sleep(2)
    except KeyboardInterrupt:
        print("Stopping sessions and restoring connected devices…")
    finally:
        manager.shutdown()
        try:
            client.request("PUT", "presence", {"online": False, "bridgeId": bridge_id(), "lastSeen": int(time.time() * 1000)})
        except requests.RequestException:
            pass


if __name__ == "__main__":
    main()
