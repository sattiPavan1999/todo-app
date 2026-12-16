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
            when {
                anyOf {
                    changeset "frontend/**"
                    changeset "Todo.Api/**"
                    changeset "Todo.Api.Tests/**"
                }
            }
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
                    when {
                        changeset "frontend/**"
                    }
                    steps {
                        sh '''
                            cd frontend
                            npm ci
                            npm test
                        '''
                    }
                }
                stage('run BE tests') {
                    when {
                        anyOf {
                            changeset "Todo.Api/**"
                            changeset "Todo.Api.Tests/**"
                        }
                    }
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
                    when {
                        changeset "frontend/**"
                    }
                    steps {
                        sh 'docker build -t $DOCKER_USER/todo-frontend:$IMAGE_TAG ./frontend'
                    }
                }
                stage('build backend image') {
                    when {
                        anyOf {
                            changeset "Todo.Api/**"
                            changeset "Todo.Api.Tests/**"
                        }
                    }
                    steps {
                        sh 'docker build -t $DOCKER_USER/todo-backend:$IMAGE_TAG ./Todo.Api'
                    }
                }
            }
        }
        stage('Parallel images push') {
            parallel {
                stage('Tag and Push FE Image') {
                    when {
                        changeset "frontend/**"
                    }
                    steps {
                        withDockerRegistry(credentialsId: 'dockerhub-id', url: 'https://index.docker.io/v1/') {
                            sh '''
                                docker push $DOCKER_USER/todo-frontend:$IMAGE_TAG
                            '''
                        }
                    }
                }
                stage('Tag and Push BE Image') {
                    when {
                        anyOf {
                            changeset "Todo.Api/**"
                            changeset "Todo.Api.Tests/**"
                        }
                    }
                    steps {
                        withDockerRegistry(credentialsId: 'dockerhub-id', url: 'https://index.docker.io/v1/') {
                            sh '''
                                docker push $DOCKER_USER/todo-backend:$IMAGE_TAG
                            '''
                        }
                    }
                }
            }
        }

        stage('Update GitOps Repository') {
            when {
                anyOf {
                    changeset "frontend/**"
                    changeset "Todo.Api/**"
                    changeset "Todo.Api.Tests/**"
                }
            }

            steps {
                dir('todo-gitops') {

                    // Clone GitOps repository
                    git branch: 'main',
                        url: 'https://github.com/sattiPavan1999/todo-app-gitops.git'

                    script {

                        // Detect changed components
                        def frontendChanged = currentBuild.changeSets.any { changeSet ->
                            changeSet.items.any { item ->
                                item.affectedFiles.any {
                                    it.path.startsWith('frontend/')
                                }
                            }
                        }

                        def backendChanged = currentBuild.changeSets.any { changeSet ->
                            changeSet.items.any { item ->
                                item.affectedFiles.any {
                                    it.path.startsWith('Todo.Api/') ||
                                    it.path.startsWith('Todo.Api.Tests/')
                                }
                            }
                        }

                        echo "Frontend changed: ${frontendChanged}"
                        echo "Backend changed: ${backendChanged}"

                        // Update only the changed frontend image
                        if (frontendChanged) {

                            env.FRONTEND_IMAGE =
                                "${DOCKER_USER}/todo-frontend:${IMAGE_TAG}"

                            sh '''
                                echo "Updating frontend image to $FRONTEND_IMAGE"

                                yq -i '
                                    (.spec.template.spec.containers[] |
                                    select(.name == "todo-frontend").image) = strenv(FRONTEND_IMAGE)
                                ' todo-k8s/08-frontend-deployment.yaml
                            '''
                        }

                        // Update only the changed backend image
                        if (backendChanged) {

                            env.BACKEND_IMAGE =
                                "${DOCKER_USER}/todo-backend:${IMAGE_TAG}"

                            sh '''
                                echo "Updating backend image to $BACKEND_IMAGE"

                                yq -i '
                                    (.spec.template.spec.containers[] |
                                    select(.name == "todo-backend").image) = strenv(BACKEND_IMAGE)
                                ' todo-k8s/06-backend-deployment.yaml
                            '''
                        }
                    }

                    // Verify updated image references
                    sh '''
                        echo "Current frontend image:"
                        yq '.spec.template.spec.containers[] |
                            select(.name == "todo-frontend").image' \
                            todo-k8s/08-frontend-deployment.yaml

                        echo "Current backend image:"
                        yq '.spec.template.spec.containers[] |
                            select(.name == "todo-backend").image' \
                            todo-k8s/06-backend-deployment.yaml
                    '''

                    // Commit and push GitOps changes
                    sh '''
                        git config user.name "pavan jenkins"
                        git config user.email "jenkins@users.noreply.github.com"

                        git add todo-k8s/

                        if git diff --cached --quiet; then
                            echo "No GitOps changes to commit."
                        else
                            git commit -m "Update application images to ${IMAGE_TAG}"
                        fi
                    '''

                    withCredentials([
                        gitUsernamePassword(
                            credentialsId: 'gitops-github-creds',
                            gitToolName: 'Default'
                        )
                    ]) {
                        sh '''
                            git push origin main
                        '''
                    }
                }
            }
        }

    }
}
