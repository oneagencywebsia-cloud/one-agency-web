FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf
COPY security-headers.conf /etc/nginx/security-headers.conf

# Copy website files
COPY index.html /usr/share/nginx/html/index.html
COPY robots.txt /usr/share/nginx/html/robots.txt
COPY chat.js /usr/share/nginx/html/chat.js
COPY sitemap.xml /usr/share/nginx/html/sitemap.xml
COPY llms.txt llms-full.txt index.md /usr/share/nginx/html/
COPY de504f6a6ae46f2e8ea864067cf2fb91.txt /usr/share/nginx/html/de504f6a6ae46f2e8ea864067cf2fb91.txt
COPY logo.png /usr/share/nginx/html/logo.png
COPY logo-one2.png logo-one2-blanco.png orbita-icono.png /usr/share/nginx/html/
COPY favicon.ico favicon-48.png favicon-96.png favicon.svg apple-touch-icon.png /usr/share/nginx/html/
COPY carrillo-logo.png /usr/share/nginx/html/carrillo-logo.png
COPY og-image.jpg /usr/share/nginx/html/og-image.jpg
COPY 404.html /usr/share/nginx/html/404.html
COPY blog/ /usr/share/nginx/html/blog/
COPY servicios/ /usr/share/nginx/html/servicios/
COPY recursos/ /usr/share/nginx/html/recursos/
COPY privacidad/ /usr/share/nginx/html/privacidad/
COPY casos/ /usr/share/nginx/html/casos/
COPY contacto/ /usr/share/nginx/html/contacto/
COPY como-trabajamos/ /usr/share/nginx/html/como-trabajamos/
COPY preguntas-frecuentes/ /usr/share/nginx/html/preguntas-frecuentes/
COPY automatizacion/ /usr/share/nginx/html/automatizacion/
COPY soluciones-para-instaladores/ /usr/share/nginx/html/soluciones-para-instaladores/
COPY sobre-nosotros/ /usr/share/nginx/html/sobre-nosotros/
COPY crm/ /usr/share/nginx/html/crm/
COPY media/ /usr/share/nginx/html/media/
COPY fonts/ /usr/share/nginx/html/fonts/

EXPOSE 80
