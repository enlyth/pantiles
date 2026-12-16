# Production

The Cloudflare Tunnel on the Linux host routes `pantiles.enlyth.com` to
`http://127.0.0.1:5190`. Nginx serves only the static Vite build. The runner
doesn't need access to Docker, sudo, SSH keys or Cloudflare credentials.

## Deploy and recover

Each push to `main` builds the pushed revision. For a push containing several
commits, that means the last commit. To rebuild the current branch tip, run
[Deploy Pantiles](https://github.com/enlyth/pantiles/actions/workflows/deploy.yml)
manually on `main`. Older runs cannot replace a newer deployment.

The workflow runs the lighting and movement checks, builds the site and syncs
`dist/` to the inactive directory. It switches `current` atomically, then
compares the served page, scripts, styles and lighting grid with the build.
If the check fails, it restores the previous link.

Inspect the host with these commands.

```sh
cd /opt/pantiles
docker compose ps
cat site/current/commit
curl -I http://127.0.0.1:5190/
systemctl status 'actions.runner.*pantiles*'
```

To undo an application change, revert it on `main` and push. For immediate
recovery while the runner is idle, check the other slot's `commit` and
`dist/index.html` first. Only switch to a known good build. For example,
to restore blue when green is live, run the following from `/opt/pantiles`.

```sh
sudo -u gha-pantiles ln -sfn blue site/pending
sudo -u gha-pantiles mv -Tf site/pending site/current
curl -fI http://127.0.0.1:5190/
```

## Host setup

1. Install Docker Compose, Git, curl and rsync. Create the dedicated Linux
   account `gha-pantiles` with its own home. Register a repository runner
   for the private Pantiles repository under that account with the extra
   label `pantiles`. Install and start its systemd service as that user.
2. From this directory, install the server files as an administrator.
   Repeat this step for changes to the container or Nginx configuration.
   The application workflow only updates the contents of `site/`.

   ```sh
   sudo install -d -m 755 /opt/pantiles
   sudo install -d -m 755 -o gha-pantiles -g gha-pantiles /opt/pantiles/site
   sudo install -m 644 compose.yaml nginx.conf /opt/pantiles/
   cd /opt/pantiles
   sudo docker compose up -d --force-recreate
   ```

3. Run the workflow on `main` and check the origin. Add a published
   application route on the existing tunnel with hostname `pantiles.enlyth.com`,
   type HTTP, URL `127.0.0.1:5190` and no path filter.
