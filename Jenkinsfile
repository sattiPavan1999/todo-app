pipeline {
    agent any
    environment {
        DOCKER_USER = "pavanreddy1999"
    }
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
        stage('get image tag') {
            steps {
                script {
                    env.IMAGE_TAG = sh(
                        script: 'git rev-parse --short=7 HEAD',
                        returnStdout: true
                    ).trim()

                    echo "Docker Image Tag: ${env.IMAGE_TAG}"
                }
            }
        }
        stage('Parallel Tests') {
            parallel {
                stage('run FE tests') {
                    steps {
                        sh '''
                            cd frontend
                            npm ci
                            npm test
                        '''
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
            }
        }
        stage('Parallel images build') {
            parallel {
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
            }
        }
        stage('Parallel images push') {
            parallel {
                stage('Tag and Push FE Image') {
                    steps {
                        withDockerRegistry(credentialsId: 'dockerhub-id', url: 'https://index.docker.io/v1/') {
                            sh '''
                                docker push pavanreddy1999/todo-frontend:v4
                            '''
                        }
                    }
                }
                stage('Tag and Push BE Image') {
                    steps {
                        withDockerRegistry(credentialsId: 'dockerhub-id', url: 'https://index.docker.io/v1/') {
                            sh '''
                                docker push pavanreddy1999/todo-backend:v4
                            '''
                        }
                    }
                }
            }
        }
    }
}

