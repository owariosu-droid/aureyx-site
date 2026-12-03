# Studio YouTube conversion service

This worker runs separately from the Vercel website. It needs Python, Node.js, ffmpeg, persistent process execution, and outbound access to YouTube. The website works without it; the YouTube button stays disabled until both server-only environment variables are configured. Local file conversion, image cropping, pitch, and BPM need no service.

## Connect it

1. Deploy this directory's Dockerfile to a container host with HTTPS. Set `MEDIA_SERVICE_TOKEN` to a random secret of at least 32 characters. Generate one with `python3 -c 'import secrets; print(secrets.token_urlsafe(48))'`. Use the host's secret settings, not source control.
2. Set the website's `STUDIO_MEDIA_SERVICE_URL` to the service's HTTPS origin, and `STUDIO_MEDIA_SERVICE_TOKEN` to the same secret. Redeploy the website. Never prefix these variables with `NEXT_PUBLIC_`.
3. Check `/health`, then try a short YouTube video you own through `/studio?tool=audio`. Confirm the MP3's duration and playback. A healthy worker does not guarantee YouTube will permit extraction from that host.

For a local container, build with `docker build -t aureyx-converter services/youtube-mp3` and run with `docker run --rm --env MEDIA_SERVICE_TOKEN -p 8080:8080 aureyx-converter` after exporting the secret in your shell.

The worker requires authentication, validates video IDs, uses fixed YouTube URLs, excludes playlists/live/over-10-minute videos, limits one concurrent job and 20 attempts per hour, kills extraction after 100 seconds, caps downloads, and deletes temporary files after each response. `HOURLY_LIMIT` changes the global hourly cap. The Next.js proxy rejects cross-origin browser requests and malformed URLs; it never accepts a visitor-supplied download host. The conversion worker cannot be embedded or called directly from the browser.

YouTube can reject datacenter addresses or change its extraction requirements. Keep the pinned yt-dlp version reviewed and current. No cookies, account credentials, third-party download sites, or payment services are included. Do not deploy this worker to a host containing unrelated credentials or internal services; give it only its token and restricted network/container permissions.

## Validation

Run `python3 -m unittest discover -s services/youtube-mp3 -p 'test_*.py'`. This covers request validation, authentication, download response headers, and temporary-file cleanup using a mocked extractor. Real YouTube extraction must be verified on the selected deployment host; no host or service credentials are configured in this repository.

## Suggested first host: Render Free

The repository includes a root `render.yaml` blueprint using **only the free plan** and an automatically generated service token. Open https://render.com/deploy?repo=https://github.com/owariosu-droid/aureyx-site and review the plan before deploying. Sign-in and repository access are handled by Render. No hosting account or paid service has been created by this code change.

After deployment, copy the service HTTPS URL and `MEDIA_SERVICE_TOKEN` from your Render dashboard into the website's two server-only variables listed above. Do not paste the token into chat, commit it, or put it in a public environment variable. Redeploy Vercel, then test with a short video you own.

Render Free sleeps after 15 idle minutes and takes about a minute to wake. Visit the worker's `/health` URL first and wait for `ok`, then try conversion. A cold request can exceed the website timeout; retry after the service is awake. Free hosts have limited resources, so this worker runs one conversion at a time. If YouTube permits extraction from the host and you want consistent startup, Render's listed 512 MB always-on compute option is $7/month. Railway Hobby is an alternative with a $5 monthly minimum and metered additional usage. Prices and limits should be reviewed on the providers' pages before enabling a paid plan.

References: https://render.com/docs/free, https://render.com/pricing, https://railway.com/pricing.
