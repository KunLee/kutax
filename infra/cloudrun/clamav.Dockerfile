# ClamAV for the Cloud Run sidecar. Signatures are downloaded when the image is built, so an instance that starts from
# zero only loads them from disk instead of fetching ~200 MB first. The image's freshclam then fetches whatever changed
# since the build as soon as the instance starts, and keeps checking while it runs: no schedule is needed. Every
# release rebuilds this image, which keeps that catch-up small.
FROM clamav/clamav:1.5.5@sha256:46eb6eaa5c37f92e472b9347090a5bb09f6d2ed57a0fce36af0843ddea98eddd
# One copy of the signatures in memory: reloading alongside the old set would double clamd's memory for a minute.
RUN sed -i 's/^#\?ConcurrentDatabaseReload .*/ConcurrentDatabaseReload no/' /etc/clamav/clamd.conf \
    && grep -q '^ConcurrentDatabaseReload no' /etc/clamav/clamd.conf || echo 'ConcurrentDatabaseReload no' >> /etc/clamav/clamd.conf
RUN freshclam --foreground --stdout && chown -R clamav:clamav /var/lib/clamav
