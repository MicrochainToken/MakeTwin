# Docker setup

Docker provides Blender 4.2.23, Python, Pillow, Poppler and Node.js 22 in one
local image. Install Docker Desktop (macOS/Windows) or Docker Engine with the
Compose plugin (Linux). Start Docker before running these commands. No local
Blender or Python installation is required for this route.

The image targets Linux amd64. Apple Silicon uses Docker Desktop's amd64
emulation, which can be slower; native ARM execution is not provided. Windows
users should use a WSL2 shell with Docker Desktop integration. The automated
container checks run on Linux amd64; macOS and Windows host integration requires
further validation. Rendering uses the CPU; no GPU setup is needed.

## Build and check

From the repository root or the extracted skill folder:

```sh
mkdir -p inputs output
export MAKETWIN_UID="$(id -u)" MAKETWIN_GID="$(id -g)"
docker compose build tools
docker compose run --rm tools
```

The first build downloads Blender and system dependencies. Later modeling and
example commands use the local image. The UID/GID settings keep generated files
owned by your user on Linux; repeat the export in each new terminal. Compose
defaults to UID/GID 1000 when these variables are unset. Do not use `sudo` to
create the mounted folders.

The default command runs `doctor.py --agent`, including Blender, photo/PDF and
Node checks. It makes no model calls. Rebuild the image after updating MakeTwin
source or dependencies.

## Try the example

Choose a new, empty subfolder name for each smoke run:

```sh
docker compose run --rm tools python3 /opt/maketwin/scripts/doctor.py --smoke --out /work/output/example
```

The generated files are now in `output/example` on your computer. To view them:

```sh
docker compose run --rm --service-ports viewer python3 -m http.server 8000 --bind 0.0.0.0 --directory /work/output/example
```

Open http://127.0.0.1:8000. Press Ctrl+C to stop the server. The port is published
only on your computer's loopback interface. Serving requires `0.0.0.0` **inside**
the container so Docker can forward the port.

For a generated model saved directly in `output`, use `docker compose up viewer`;
stop it with `docker compose down`. Output files survive container removal.

## Use your coding agent

Run your coding agent on the host with its existing model access. Docker supplies
the modeling tools; it does not install an agent or generate a product by itself.
Put photos and manuals in `inputs`. The input mount is read-only; `output` is
writable. Neither folder is included in the image. Do not put credentials or
private inputs in the skill's source folders.

Give the agent this prompt from the repository root:

```text
Read SKILL.md and docs/DOCKER.md. Model the product in inputs, using any supplied
manual and dimensions. Save the source, model, metadata, viewer, renders and
REVIEW.md in output. Run shell tools through `docker compose run --rm tools`.
Inside the container the skill is /opt/maketwin, inputs are /work/inputs and
output is /work/output. Use container paths in build scripts and tool arguments;
use the host files to inspect images, edit source and review the result.
Follow the skill's evidence, review and delivery checks. Preserve partial status
and report remaining findings.
```

For example, after the agent has authored `output/build.py`:

```sh
docker compose run --rm tools bash /opt/maketwin/scripts/blender.sh -b --python /work/output/build.py -- --out /work/output/model.blend
```

Use the same command prefix for the checker, exporter and validators described
in SKILL.md, replacing host paths with container paths. Relative paths resolve
from `/work/output`. The skill source is installed at `/opt/maketwin`; edit host
source and rebuild to change the tools. The agent stays responsible for reviewing
images and renders and for following its approved time and usage budget.

## Regression checks

Use a new output subfolder:

```sh
docker compose run --rm tools bash /opt/maketwin/tests/run_tests.sh /work/output/tests
```

This runs Blender, Python and Node regressions, including CPU rendering. Actual
browser checks run separately in the Docker CI workflow using Playwright on the
host against the container-served viewer. Passing these tests verifies tooling,
not the fidelity of a reconstructed product.

## Third-party software

The image retains Blender’s bundled notices, Node.js’s license at
`/usr/share/doc/nodejs/LICENSE`, and Debian package notices under
`/usr/share/doc`. The viewer’s existing third-party licenses remain alongside
its assets. This workflow builds a local image; it does not publish an image to
a container registry.

## Troubleshooting

- **Cannot connect to Docker:** start Docker Desktop or your Docker Engine service.
- **Port 8000 is busy:** stop the existing server or change the host port in
  `compose.yaml`, for example `127.0.0.1:8001:8000`.
- **Permission denied in output:** check the UID/GID exports and ownership of
  `output`. Retain your files and correct their ownership before retrying.
- **Example folder already exists:** choose a new subfolder; the smoke command
  deliberately avoids overwriting prior results.
- **Build download fails:** retry the build. Blender downloads are checksum
  verified and fall back to a second mirror. Corporate proxies may require
  Docker's proxy configuration; never commit proxy credentials.
