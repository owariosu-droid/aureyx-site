import importlib.util
import json
import os
from pathlib import Path
import threading
import unittest
from unittest.mock import patch
import urllib.request
import urllib.error

spec = importlib.util.spec_from_file_location("converter", Path(__file__).with_name("server.py"))
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)


class ConverterTests(unittest.TestCase):
    def test_ids(self):
        self.assertTrue(server.valid_id("c0ed8NQsNNA"))
        for value in [None, [], "https://127.0.0.1", "c0ed8NQsNNA;sh", "../secrets"]:
            self.assertFalse(server.valid_id(value))

    def test_request_and_cleanup(self):
        http = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        thread = threading.Thread(target=http.serve_forever, daemon=True)
        thread.start()
        base = "http://127.0.0.1:" + str(http.server_port)
        paths = []
        def extract(command, **kwargs):
            output = Path(command[command.index("--output") + 1].replace("%(ext)s", "mp3"))
            paths.append(output)
            output.write_bytes(b"ID3-test-audio")
            self.assertEqual(command[-1], "https://www.youtube.com/watch?v=c0ed8NQsNNA")
            self.assertFalse(kwargs.get("shell", False))
            return type("Result", (), {"returncode": 0})()
        def post(payload, token="x" * 40):
            request = urllib.request.Request(base + "/convert", data=json.dumps(payload).encode(), headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
            return urllib.request.urlopen(request)
        try:
            with patch.dict(os.environ, {"MEDIA_SERVICE_TOKEN": "x" * 40}), patch.object(server.subprocess, "run", side_effect=extract):
                with self.assertRaises(urllib.error.HTTPError) as error:
                    post({"id": "c0ed8NQsNNA"}, "wrong")
                self.assertEqual(error.exception.code, 401)
                with self.assertRaises(urllib.error.HTTPError) as error:
                    post({"id": "http://localhost"})
                self.assertEqual(error.exception.code, 400)
                with post({"id": "c0ed8NQsNNA"}) as response:
                    self.assertEqual(response.headers["Content-Type"], "audio/mpeg")
                    self.assertEqual(response.read(), b"ID3-test-audio")
                for _ in range(100):
                    if not paths[0].parent.exists(): break
                    threading.Event().wait(.01)
                self.assertFalse(paths[0].parent.exists())
        finally:
            http.shutdown(); http.server_close(); thread.join()


if __name__ == "__main__":
    unittest.main()
