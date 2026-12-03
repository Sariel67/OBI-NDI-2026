FROM alpine:3.23

RUN apk add --no-cache lighttpd

COPY Projet/ /var/www/localhost/htdocs/

EXPOSE 80

CMD ["lighttpd", "-D", "-f", "/etc/lighttpd/lighttpd.conf"]

