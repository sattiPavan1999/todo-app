we need to install dotnet 10 and node 22 and npm in our ec2 instance because while running ci/cd -> in tests stage -> both FE and BE needs to run the tests
commands:

1. curl -fsSL https://rpm.nodesource.com/setup_22.x -o nodesource_setup.sh
   bash nodesource_setup.sh
   dnf clean all
   dnf makecache
   dnf install -y nodejs --allowerasing

2. sudo dnf install -y dotnet-sdk-10.0

In github:
Go to setting -> webhooks -> give payload : http://<jenkins-IP>:8080/github-webhook/ -> application type: application/json
And select "GitHub hook trigger for GITScm polling" in jenkins project
so that ci/cd will be triggered when push happend to github repo

3. install this in ec2 because it is req package to update image tags in gitops repo

sudo wget https://github.com/mikefarah/yq/releases/latest/download/yq_linux_amd64 \
 -O /usr/local/bin/yq

sudo chmod +x /usr/local/bin/yq
