0. Instalar mongodb (esto se está realizando sobre ubuntu)
1. Borrar los node_modules
2. Arrancar con npm start
3. En la consola de mongo, ejecutar lo siguiente 
mongo --eval 'db.createCollection("users")' FLUXO
mongo --eval 'db.createCollection("groups")' FLUXO
mongo --eval 'db.createCollection("dashboard")' FLUXO
mongo --eval 'db.createCollection("data-source")' FLUXO
mongo --eval 'db.createCollection("files")' FLUXO
mongo --eval 'db.createCollection("features")' FLUXO
mongo --eval 'db.groups.insert( { "_id": ObjectId("135792467811111111111110"), "role": "FLUXO_ADMIN_ROLE", "name" : "ADMIN",  "users":[ ObjectId("135792467811111111111111")  ] }   )' FLUXO
mongo --eval 'db.groups.insert( { "_id": ObjectId("135792467811111111111113"), "role": "FLUXO_USER_ROLE", "name" : "RO",  "users":[] } )' FLUXO
mongo --eval 'db.users.insert( { "_id" : ObjectId("135792467811111111111111"), "role" : [ ObjectId("135792467811111111111110") ], "name" : "FLUXO", "email" : "FLUXO@FLUXO.com", "password" : "$2a$10$J48xu5KAqobLzvD8FX1LOem7NZUMuXPHID1uSHzbzTbM.wGFPXjb2" } )' FLUXO
mongo --eval ' db.users.insert( { "_id" : ObjectId("135792467811111111111112"),   "role" : [],    "name" : "FLUXOanonim",    "email" : "FLUXO@FLUXO.com",    "password" : "$2a$10$ziukAcgjgTe2XPmjO1xsruKJW1HlX0I2pvCiKZHQ69DdaCzgZA4/2" } ) ' FLUXO

#### PARA PRODUCCION AL PASAR LOS FICHEROS A LA MAQUINA, HAY QUE DARLE PERMISOS DE EJECUCION ANTES DE EJECUTAR EL DOCKER BUILD (BOTON DERECHO PERMISOS)
sudo docker build -t fluxo .
sudo docker-compose up -d
sudo docker run -p 80:80 fluxo:latest
sudo docker run -p 81:80 fluxo:latest


### SI EN WINDOWS DA UN ERROR DE QUE NO ENCUENTRA EL ENTRY POINT .sh HAY QUE CAMBIAR LA CODIFICACION DEL SCRIPT A LINUX CON EL NOTEPAD. ABAJO A LA DERECHA CAMBIAR CODIFICACION A UNIX(LF)

### AL ACTUALIZAR EL FLUXO_API, FALLA ES PORQUE HAY QUE COMENTAR TODO EL build: DEL PACKAGE.JSON. PRIMERO HAY QUE COMPILAR TODO EN LOCAL Y PASARLO AL DOCKER LA CARPETA ENTERA!! CON EL DIST COMPILADO Y TOOOODO LO QUE HAY. EJECUTAR UN npm run start:forever y reiniciar el contenedor entero. CUIDADO CON LAS IMAGENES QUE SE PIERDEN, si no subimos el dist y compilamos en el docker no hara falta esto.. pero n ova de momento

 $env:NODE_OPTIONS = "--openssl-legacy-provider"