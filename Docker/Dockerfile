FROM scratch

ARG TARGETARCH
ADD lighttpd-rootfs-${TARGETARCH}.tar.gz /

COPY index.html /var/www/localhost/htdocs/index.html
COPY frontend/ /var/www/localhost/htdocs/frontend/

EXPOSE 80

CMD ["lighttpd", "-D", "-f", "/etc/lighttpd/lighttpd.conf"]
