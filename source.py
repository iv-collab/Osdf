"""Reproduce the source archive using just the tracked files and their Git modes."""
from pathlib import Path
import subprocess
import sys
import zipfile

root, output = sys.argv[1:]
index = subprocess.check_output(['git', '-C', root, 'ls-files', '-s', '-z'])
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_STORED) as archive:
    for row in index.rstrip(b'\0').split(b'\0'):
        metadata, raw_path = row.split(b'\t', 1)
        path = raw_path.decode()
        mode = int(metadata.split()[0], 8)
        if mode not in (0o100644, 0o100755):
            raise ValueError(f'Unsupported mode for {path}')
        member = zipfile.ZipInfo('Empire-Skirmish/' + path, (2026, 1, 1, 0, 0, 0))
        member.create_system = 3
        member.external_attr = mode << 16
        archive.writestr(member, Path(root, path).read_bytes())
