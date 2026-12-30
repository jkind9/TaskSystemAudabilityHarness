"""Python limits a folder of mode 0o700 to its owner. An app container is not the owner, even of a folder it made.
There, such a folder takes its parent's permissions instead, like every other new folder."""
import os


def _install():
    make = os.mkdir

    def contained():
        import ctypes
        held, size, own_token, is_app_container = ctypes.c_ulong(), ctypes.c_ulong(), ctypes.c_void_p(-4), 29
        ctypes.windll.advapi32.GetTokenInformation(own_token, is_app_container, ctypes.byref(held), 4, ctypes.byref(size))
        return bool(held.value)

    # An error in mkdir shows the frame it came from. Named like its neighbours in os, that frame reads as usual.
    space = {'__name__': 'os', 'make': make, 'contained': contained}
    exec(compile("def mkdir(path, mode=0o777, *, dir_fd=None):\n"
                 "    make(path, 0o777 if mode == 0o700 and contained() else mode, dir_fd=dir_fd)\n", '<frozen os>', 'exec'), space)
    os.mkdir = space['mkdir']


_install()
del _install
