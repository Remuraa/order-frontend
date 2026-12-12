# order-frontend

Página em React (Vite) para criar pedidos no `order-service`.

## Requisitos
- Node.js 18+ (recomendado 22 LTS)
- `order-service` rodando em `http://localhost:8081`

## Rodando
```bash
npm install
npm run dev
```
Abra http://localhost:5173. O Vite repassa as chamadas `/api` para a porta 8081 (ver `vite.config.js`), por isso não é preciso configurar CORS no Spring durante o desenvolvimento.

## Kubernetes (minikube)

A imagem serve o build estático com nginx (porta 8080, usuário não-root). A página fica na
raiz do Gateway `apps`, o mesmo do order-service, então as chamadas a `/api/v1/orders`
vão para o order-service pelo Gateway, sem CORS.

```bash
# gera a imagem no Docker local e carrega no minikube
# (o minikube image build falha quando o DNS do minikube não alcança o Docker Hub)
docker build -t order-frontend:0.1.0 .
minikube image load order-frontend:0.1.0

# aplica Deployment, Service e HTTPRoute (namespace apps)
kubectl apply -k k8s
kubectl -n apps rollout status deployment/order-frontend
```

Acesso: **https://uemurabr.duckdns.org:32443/** (certificado Let's Encrypt do Gateway).
Por HTTP (`http://<IP do minikube>:32001/`) a página redireciona para o endereço HTTPS.

Para publicar uma versão nova, troque a tag (ex.: `0.1.1`) no comando de build e em
`k8s/deployment.yaml`, e rode os dois comandos de novo.
