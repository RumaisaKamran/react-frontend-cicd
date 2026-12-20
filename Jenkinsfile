pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

  environment {
        LD_LIBRARY_PATH = '/var/jenkins_home/lib'
}


    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out React application from GitHub'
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
    }

    post {
        always {
            echo 'Pipeline execution completed.'
        }
        success {
            echo 'All tests and build completed successfully!'
        }
        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}
