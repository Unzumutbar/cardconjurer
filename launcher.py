"""
IMPORTS
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import quote, unquote, urlsplit
import json
import mimetypes
import re
import tempfile
import threading
import webbrowser
import os

"""
SETTINGS
"""

NAME = "localhost"
PORT = 8080
DIRECTORY = os.getcwd()
IMAGE_DIRECTORY = os.path.join(DIRECTORY, "local_art")
IMAGE_TYPES = (".png", ".jpg", ".jpeg", ".webp", ".bmp", ".svg", ".gif", ".avif")
MAX_IMAGE_SIZE = 500 * 1024 * 1024

"""
IMAGE STORAGE
"""

image_lock = threading.Lock()


def clean_image_name(name):
    """The bare file name without anything Windows, macOS or Linux don't allow; None if it isn't an image."""
    name = re.sub(r'[\x00-\x1f<>:"/\\|?*]', "_", re.split(r"[/\\]", name)[-1])
    stem, extension = os.path.splitext(name)
    if extension.lower() not in IMAGE_TYPES:
        return None
    stem = stem.strip(" .")[:120] or "image"
    if re.fullmatch(r"(?i)con|prn|aux|nul|com\d|lpt\d", stem.split(".")[0]):
        stem = "_" + stem
    return stem + extension


def find_same_image(data):
    """An image in local_art (or a folder in it) with exactly this content. Only files of the same size are read."""
    for folder, _, files in os.walk(IMAGE_DIRECTORY):
        for file in sorted(files):
            path = os.path.join(folder, file)
            try:
                if file.lower().endswith(IMAGE_TYPES) and os.path.getsize(path) == len(data):
                    with open(path, "rb") as image:
                        if image.read() == data:
                            return path
            except OSError:
                pass
    return None


def store_image(name, data):
    """Saves the image in local_art without ever replacing a file. Returns its path and whether it is new."""
    with image_lock:
        os.makedirs(IMAGE_DIRECTORY, exist_ok=True)
        existing = find_same_image(data)
        if existing:
            return existing, False
        stem, extension = os.path.splitext(name)
        path = os.path.join(IMAGE_DIRECTORY, name)
        number = 2
        while os.path.lexists(path):
            path = os.path.join(IMAGE_DIRECTORY, "%s (%d)%s" % (stem, number, extension))
            number += 1
        # written under another name first, so that no half-written image is left if this fails
        handle, temporary = tempfile.mkstemp(suffix=".part", dir=IMAGE_DIRECTORY)
        try:
            with os.fdopen(handle, "wb") as image:
                image.write(data)
            os.rename(temporary, path)
        except BaseException:
            os.remove(temporary)
            raise
        return path, True

"""
REQUEST HANDLER
"""


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Make the browser re-check files on every load so edited frame packs
        # and images show up without clearing the browser cache. Unchanged files
        # still come back as a quick "304 Not Modified".
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_POST(self):
        """Stores an image in local_art: POST /local_art/ with the file as body and its name in X-File-Name."""
        # Only the app itself may do this, not other websites that are open in the browser. They can't send
        # the X-File-Name header, and the host and origin show which page the request comes from.
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin")
        name = self.headers.get("X-File-Name")
        if (urlsplit("//" + host).hostname not in ("localhost", "127.0.0.1", "::1")
                or (origin is not None and origin != "http://" + host) or name is None):
            return self.answer(403, {"error": "not allowed"})
        if urlsplit(self.path).path != "/local_art/":
            return self.answer(404, {"error": "not found"})
        name = clean_image_name(unquote(name))
        if name is None:
            return self.answer(415, {"error": "not an image"})
        try:
            size = int(self.headers.get("Content-Length", ""))
        except ValueError:
            return self.answer(411, {"error": "no size given"})
        if not 0 < size <= MAX_IMAGE_SIZE:
            return self.answer(413, {"error": "empty or too large"})
        data = self.rfile.read(size)
        if len(data) != size:
            return self.answer(400, {"error": "incomplete"})
        try:
            path, new = store_image(name, data)
        except OSError as error:
            return self.answer(500, {"error": str(error)})
        path = os.path.relpath(path, DIRECTORY).replace(os.sep, "/")
        self.answer(200, {"path": "/" + quote(path), "new": new})

    def answer(self, status, content):
        content = json.dumps(content).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

"""
SERVER
"""


class Server(ThreadingHTTPServer):
    # The page loads many images and scripts at once. Answer them in parallel, and
    # let more of them wait in line than the default of 5; the rest gets refused.
    request_queue_size = 256

"""
START APP
"""

if __name__ == "__main__":
    # Read the system's file types once; otherwise every request of the first page
    # load does it at the same time, which takes many seconds.
    mimetypes.init()
    webServer = Server((NAME, PORT), Handler)
    print("Server started http://%s:%s" % (NAME, PORT))

    try:
        webbrowser.open('http://localhost:8080', new=2)
        webServer.serve_forever()
    except KeyboardInterrupt:
        pass

    webServer.server_close()
    print("Server stopped.")
