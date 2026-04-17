from __future__ import annotations

import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SETTINGS_PATH = ROOT / "NETTOOB.INI"


def build_ini(settings: dict[str, object]) -> str:
    return "\n".join(
        [
            "[Player]",
            f"FileName={settings.get('playerFileName', '')}",
            f"FilePath={settings.get('playerFilePath', '')}",
            "",
            "[ScreenSaver]",
            f"FileName={settings.get('screenSaverFileName', '')}",
            f"FilePath={settings.get('screenSaverFilePath', '')}",
            f"Position={settings.get('screenSaverPosition', 'fullscreen')}",
            f"Enabled={'ON' if settings.get('screenSaverEnabled') else 'OFF'}",
            f"SoundOnce={'ON' if settings.get('soundOnceEnabled') else 'OFF'}",
            f"Password={settings.get('password', '')}",
            f"StartAfter={settings.get('startAfterMinutes', 10)}",
            "",
        ]
    )


def parse_ini(ini_text: str) -> dict[str, object]:
    result: dict[str, object] = {}
    current_section = ""

    for raw_line in ini_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("[") and line.endswith("]"):
            current_section = line[1:-1]
            continue
        if "=" not in line:
            continue

        key, value = line.split("=", 1)

        if current_section == "Player":
            if key == "FileName":
                result["playerFileName"] = value
            elif key == "FilePath":
                result["playerFilePath"] = value

        if current_section == "ScreenSaver":
            if key == "FileName":
                result["screenSaverFileName"] = value
            elif key == "FilePath":
                result["screenSaverFilePath"] = value
            elif key == "Position":
                result["screenSaverPosition"] = value.lower()
            elif key == "Enabled":
                result["screenSaverEnabled"] = value.upper() == "ON"
            elif key == "SoundOnce":
                result["soundOnceEnabled"] = value.upper() == "ON"
            elif key == "Password":
                result["password"] = value
            elif key == "StartAfter":
                try:
                    result["startAfterMinutes"] = int(value)
                except ValueError:
                    result["startAfterMinutes"] = 0

    return result


class NetToobHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        if self.path == "/api/settings":
            self._handle_get_settings()
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path == "/api/settings":
            self._handle_post_settings()
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def _handle_get_settings(self) -> None:
        if not SETTINGS_PATH.exists():
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        settings = parse_ini(SETTINGS_PATH.read_text(encoding="utf-8"))
        body = json.dumps(settings).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _handle_post_settings(self) -> None:
        content_length = int(self.headers.get("Content-Length", "0"))
        payload = self.rfile.read(content_length).decode("utf-8")
        settings = json.loads(payload or "{}")
        SETTINGS_PATH.write_text(build_ini(settings), encoding="utf-8")

        body = json.dumps({"ok": True, "path": str(SETTINGS_PATH.name)}).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    server = ThreadingHTTPServer(("127.0.0.1", 4173), NetToobHandler)
    print("Serving NET TOOB on http://127.0.0.1:4173")
    server.serve_forever()


if __name__ == "__main__":
    main()
