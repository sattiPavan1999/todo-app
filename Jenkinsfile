pipeline {
    agent any
    stages {
        stage('cleanws') {
            steps {
                cleanWs()
            }
        }
        stage('code') {
            steps {
                git branch: 'main', url: 'https://github.com/sattiPavan1999/todo-app.git'
            }
        }
        stage('run BE tests') {
            steps {
                sh '''
                    cd Todo.Api.Tests
                    dotnet test
                '''
            }
        }
        stage('run FE tests') {
            steps {
                sh '''
                    cd frontend
                    npm ci
                    npm test
                '''
            }
        }
        stage('build frontend image') {
            steps {
                sh 'docker build -t pavanreddy1999/todo-frontend:v4 ./frontend'
            }
        }
        stage('build backend image') {
            steps {
                sh 'docker build -t pavanreddy1999/todo-backend:v4 ./Todo.Api'
            }
        }
        stage('Tag and Push Image') {
            steps {
                withDockerRegistry(credentialsId: 'dockerhub-id', url: 'https://index.docker.io/v1/') {
                    sh '''
                        docker push pavanreddy1999/todo-frontend:v4
                        docker push pavanreddy1999/todo-backend:v4
                    '''
                }
            }
        }
    }
}

