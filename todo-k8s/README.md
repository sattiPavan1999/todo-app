0. launch cluster (minimum of t2.medium or t3.medium one control and two workers)

1. create workspace -> kubectl create ns todo-app

2. create secret through command ->

kubectl create secret generic postgres-secret \
 -n todo-app \
 --from-literal=POSTGRES_DB=todo_db \
 --from-literal=POSTGRES_USER=postgres \
 --from-literal=POSTGRES_PASSWORD='postgres'

3. install argocd and then deploy the yml files from todo-k8s folder
