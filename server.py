#!/usr/bin/env python3
import http.server
import socketserver
import os
import shutil
import json

PORT = 8080
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
EXCEL_FILE = os.path.join(BASE_DIR, "Opgaver_PWI_Ejendomme.xlsx")
BACKUP_FILE = os.path.join(BASE_DIR, "Opgaver_PWI_Ejendomme.backup.xlsx")


class PWIRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        # Sikrer at browseren altid henter den nyeste version af Excel-filen
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _save_excel(self):
        try:
            content_length = int(self.headers.get("Content-Length", 0))
            if content_length < 100:
                self._send_json(400, {"ok": False, "error": "Ingen eller ugyldig data modtaget"})
                return

            body = self.rfile.read(content_length)

            # Valider at det er en rigtig .xlsx-fil (starter med ZIP-signaturen 'PK')
            if not body.startswith(b"PK"):
                self._send_json(400, {"ok": False, "error": "Filen er ikke et gyldigt .xlsx-arkiv"})
                return

            # Lav sikkerhedskopi af den eksisterende fil før overskrivning
            if os.path.exists(EXCEL_FILE):
                shutil.copy2(EXCEL_FILE, BACKUP_FILE)

            # Skriv atomisk via midlertidig fil så Excel-filen aldrig bliver korrupt
            tmp_file = EXCEL_FILE + ".tmp"
            with open(tmp_file, "wb") as f:
                f.write(body)
            os.replace(tmp_file, EXCEL_FILE)

            print(f"[GEMT] {EXCEL_FILE} ({len(body)} bytes)")
            self._send_json(200, {"ok": True, "bytes": len(body)})

        except PermissionError:
            self._send_json(500, {
                "ok": False,
                "error": "Adgang nægtet – luk Excel-filen hvis den er åben på computeren/serveren."
            })
        except Exception as e:
            self._send_json(500, {"ok": False, "error": str(e)})

    def do_POST(self):
        # Håndterer både /save-excel og /save-excel.php fra webappen
        path = self.path.split("?")[0]
        if path in ("/save-excel", "/save-excel.php"):
            self._save_excel()
        else:
            self._send_json(404, {"ok": False, "error": "Ukendt endpoint"})

    def do_PUT(self):
        path = self.path.split("?")[0]
        if path in ("/Opgaver_PWI_Ejendomme.xlsx", "/save-excel"):
            self._save_excel()
        else:
            self._send_json(404, {"ok": False, "error": "Ukendt endpoint"})

    def _send_json(self, status_code, payload):
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    print(f"Mappe:      {BASE_DIR}")
    print(f"Excel-fil:  {EXCEL_FILE}")
    print(f"Server korer pa: http://0.0.0.0:{PORT}")
    with ReusableTCPServer(("0.0.0.0", PORT), PWIRequestHandler) as httpd:
        httpd.serve_forever()