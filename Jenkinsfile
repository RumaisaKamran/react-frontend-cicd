pipeline {
    agent any

    triggers {
        pollSCM('H/5 * * * *')
    }

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
        LD_LIBRARY_PATH = '/var/jenkins_home/lib'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Automated Tests') {
            steps {
                sh 'npm test -- --run'
            }
        }

        stage('Production Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Build and Push Docker Image') {
            steps {
                sh '''
                    set -eu

                    SA=/var/run/secrets/kubernetes.io/serviceaccount

                    K8S_VERSION=$(curl -fsSL https://dl.k8s.io/release/stable.txt)

                    curl -fsSLo kubectl \
                    https://dl.k8s.io/release/${K8S_VERSION}/bin/linux/amd64/kubectl

                    chmod +x kubectl

                    export KUBECONFIG="$WORKSPACE/kubeconfig"

                    ./kubectl config set-cluster in-cluster \
                    --server="https://${KUBERNETES_SERVICE_HOST}:${KUBERNETES_SERVICE_PORT}" \
                    --certificate-authority="$SA/ca.crt"

                    ./kubectl config set-credentials jenkins \
                    --token="$(cat "$SA/token")"

                    ./kubectl config set-context jenkins \
                    --cluster=in-cluster \
                    --user=jenkins \
                    --namespace=jenkins

                    ./kubectl config use-context jenkins

                    POD="react-kaniko-${BUILD_NUMBER}"

                    cat > kaniko-pod.yaml <<EOF
apiVersion: v1
kind: Pod
metadata:
  name: ${POD}
  namespace: jenkins
spec:
  restartPolicy: Never
  containers:
    - name: kaniko
      image: ghcr.io/osscontainertools/kaniko:latest
      args:
        - --context=git://github.com/RumaisaKamran/react-frontend-cicd.git
        - --dockerfile=Dockerfile
        - --destination=r0m43/react-frontend:${BUILD_NUMBER}
        - --destination=r0m43/react-frontend:latest
      volumeMounts:
        - name: docker-config
          mountPath: /kaniko/.docker/
  volumes:
    - name: docker-config
      secret:
        secretName: docker-registry-config
        items:
          - key: .dockerconfigjson
            path: config.json
EOF

                    ./kubectl apply -f kaniko-pod.yaml

                    if ! ./kubectl wait \
                    --for=jsonpath='{.status.phase}'=Succeeded \
                    pod/"$POD" --timeout=600s; then
                        ./kubectl logs "$POD" || true
                        exit 1
                    fi

                    ./kubectl logs "$POD"

                    ./kubectl delete pod "$POD" --wait=false
                '''
            }
        }
    }

    post {
        always {
            echo 'Pipeline execution completed.'
        }
        success {
            echo 'Tests, build and Docker image push completed!'
        }
        failure {
            echo 'Pipeline failed. Check console output.'
        }
    }
}
