def runCommand(String unixCommand, String windowsCommand = null) {
  if (isUnix()) {
    sh unixCommand
  } else {
    bat(windowsCommand ?: unixCommand)
  }
}

pipeline {
  agent any

  options {
    timestamps()
    ansiColor('xterm')
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }

  environment {
    CI = 'true'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Backend pays - install') {
      steps {
        dir('backend-pays') {
          script {
            runCommand('npm install')
          }
        }
      }
    }

    stage('Backend pays - tests API') {
      steps {
        dir('backend-pays') {
          script {
            runCommand('npm test')
          }
        }
      }
    }

    stage('Backend JS - syntax check') {
      steps {
        script {
          runCommand(
            "find backend-pays/src backend-central/src -name '*.js' -print0 | xargs -0 -n1 node --check",
            'powershell -NoProfile -Command "Get-ChildItem -Recurse -File backend-pays/src,backend-central/src -Filter *.js | ForEach-Object { node --check $_.FullName }"'
          )
        }
      }
    }

    stage('Frontend - install') {
      steps {
        dir('frontend') {
          script {
            runCommand('npm ci')
          }
        }
      }
    }

    stage('Frontend - typecheck') {
      steps {
        dir('frontend') {
          script {
            runCommand(
              'node node_modules/typescript/bin/tsc --noEmit',
              'node node_modules\\typescript\\bin\\tsc --noEmit'
            )
          }
        }
      }
    }

    stage('Frontend - build') {
      steps {
        dir('frontend') {
          script {
            runCommand('npm run build')
          }
        }
      }
    }

    stage('Docker Compose - validation') {
      steps {
        script {
          runCommand('docker compose config')
        }
      }
    }

    stage('Docker images - build') {
      steps {
        script {
          runCommand('docker compose build')
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts(
        artifacts: 'Jenkinsfile,docs/**/*.md,livrables-phase2/**/*.md,frontend/dist/**',
        allowEmptyArchive: true,
        fingerprint: true
      )
    }
  }
}
