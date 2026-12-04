FROM scratch

ARG TARGETARCH
ADD lighttpd-rootfs-${TARGETARCH}.tar.gz /

COPY index.html /var/www/localhost/htdocs/index.html
COPY frontend/ /var/www/localhost/htdocs/frontend/
COPY musique/ /var/www/localhost/htdocs/musique/

EXPOSE 80

CMD ["lighttpd", "-D", "-f", "/etc/lighttpd/lighttpd.conf"]
