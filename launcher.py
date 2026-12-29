"""
IMPORTS
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import webbrowser
import os

"""
SETTINGS
"""

NAME = "localhost"
PORT = 8080
DIRECTORY = os.getcwd()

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
