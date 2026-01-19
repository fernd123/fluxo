#!/bin/bash
if [ -d /fluxo/mongo/data ] 
then 
        fluxo_installed=true
else

        fluxo_installed=false
        mkdir -p /fluxo/mongo/data
fi

if pgrep -x "mongod" >/dev/null
then
        echo "mongo is running"
else
        echo "start mongo"
        mongod --dbpath /fluxo/mongo/data  --fork --logpath /fluxo/mongo/log
fi

if ! $fluxo_installed
then
        mongo --eval 'db.createCollection("users")' FLUXO                       
        mongo --eval 'db.createCollection("groups")' FLUXO
        mongo --eval 'db.createCollection("dashboard")' FLUXO
        mongo --eval 'db.createCollection("data-source")' FLUXO
        mongo --eval 'db.createCollection("files")' FLUXO
        mongo --eval 'db.createCollection("features")' FLUXO
        mongo --eval 'db.groups.insert( { "_id": ObjectId("135792467811111111111110"), "role": "FLUXO_ADMIN_ROLE", "name" : "ADMIN",  "users":[ ObjectId("135792467811111111111111")  ] }   )' FLUXO
        mongo --eval 'db.groups.insert( { "_id": ObjectId("135792467811111111111113"), "role": "FLUXO_USER_ROLE", "name" : "RO",  "users":[] } )' FLUXO
        mongo --eval 'db.users.insert( { "_id" : ObjectId("135792467811111111111111"), "role" : [ ObjectId("135792467811111111111110") ], "name" : "FLUXO", "email" : "root", "password" : "$2a$10$J48xu5KAqobLzvD8FX1LOem7NZUMuXPHID1uSHzbzTbM.wGFPXjb2" } )' FLUXO
        mongo --eval 'db.users.insert( { "_id" : ObjectId("135792467811111111111112"),   "role" : [],    "name" : "fluxoanonim",    "email" : "FLUXO@FLUXO.com",    "password" : "$2a$10$ziukAcgjgTe2XPmjO1xsruKJW1HlX0I2pvCiKZHQ69DdaCzgZA4/2" } ) ' FLUXO
        mongo --eval 'db.getCollection("data-source").insert( { "_id": ObjectId("61769b28bffca1c39f690a7c"), "ds":{"connection":{"type":"mysql","host":"192.168.8.128","port":3306,"database":"import_data","schema":null,"searchPath":null,"user":"root","password":"w5LDn8OUbsKawpTClMKRw5Vmwp0=","sid":1,"warehouse":null},"metadata":{"model_name":"Datos CSV","model_id":"","model_granted_roles":[],"optimized":false,"cache_config":{"units":"days","quantity":1,"hours":"06","minutes":"00","enabled":true},"filter":null},"model":{}},"__v":0} ) ' FLUXO

        npm install -g forever  forever-monitor nodemon http-server

        export LD_LIBRARY_PATH=/fluxo/oracle/instantclient

        a2enmod proxy
        a2enmod proxy_http
        a2enmod proxy_ajp
        a2enmod rewrite
        a2enmod deflate
        a2enmod headers
        a2enmod proxy_balancer
        a2enmod proxy_connect
        a2enmod proxy_html


        cd /fluxo/frontend/
        rm -rf node_modules/*
        echo "INSTALANDO ANGULAR"

        npm install -g @angular/cli
        npm install @angular-devkit/build-angular
        npm link @angular/cli

        npm install

        npm run build:prod

        rm  -rf /var/www/html
        cp -r  /fluxo/frontend/dist/app-fluxo  /var/www/html
        cp   /fluxo/000-default.conf /etc/apache2/sites-available
		
        rm -rf /fluxo/frontend
fi

if pgrep -x "apache2" > /dev/null
then
        echo "apache is running"
else
        echo "start apache"
        service apache2 start
fi

if ! $fluxo_installed
then
        cd /fluxo/backend
        npm install
fi

if pgrep -x "node" > /dev/null
then
        echo "node is running"
else
        echo "start node"
        cd /fluxo/backend
        #npm start >/fluxo/backend/api.log 2>&1
        npm run start:forever >/fluxo/backend/api.log 2>&1
fi

echo ""
echo "----------------------------------------------"
echo ""
echo ""
echo "usuario root"
echo "password default"
echo ""
echo ""

tail -f /dev/null