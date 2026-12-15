we need to install dotnet 10 and node 22 and npm in our ec2 instance because while running ci/cd -> in tests stage -> both FE and BE needs to run the tests
commands:

1. dnf install -y nodejs-22.24.0-1nodesource --allowerasing
2. sudo dnf install -y dotnet-sdk-10.0

In github:
Go to setting -> webhooks -> give payload : http://<jenkins-IP>:8080/github-webhook/ -> application type: application/json
And select "GitHub hook trigger for GITScm polling" in jenkins project
so that ci/cd will be triggered when push happend to github repo
