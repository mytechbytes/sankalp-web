pipeline {
    agent any

    // Build runs directly on the agent — no Docker.
    // Uses the node/npm already on the agent's PATH (Node >= 18 required for Vite).
    // The Install stage prints versions and fails clearly if they're missing.

    environment {
        // ── Deploy target ─────────────────────────────────────────────────────
        // Host/path/URL are set per-branch in the Configure stage.
        // Caddy serves the site straight from DEPLOY_PATH.
        PRODUCTION_USER = 'ubuntu'
        APP_NAME        = 'sankalp'
    }

    options {
        // Keep last 10 builds — prevents disk bloat on Jenkins server
        buildDiscarder(logRotator(numToKeepStr: '5'))

        // Abort if pipeline exceeds 15 minutes (static build is fast)
        timeout(time: 15, unit: 'MINUTES')

        // Prevent concurrent builds — avoids overlapping rsyncs to the same path
        disableConcurrentBuilds()

        // Add timestamps to all console output
        timestamps()
    }

    stages {

        // ─────────────────────────────────────────────────────────────────────
        // Stage 0: Configure
        // Set branch-specific environment so all later stages are
        // environment-agnostic. main → production, develop → staging.
        // ─────────────────────────────────────────────────────────────────────
        stage('Configure') {
            steps {
                script {
                    switch (env.BRANCH_NAME) {
                        case 'main':
                            env.DEPLOY_ENV   = 'production'
                            env.TARGET_HOST  = '161.118.161.178'
                            env.DEPLOY_PATH  = '/var/www/sankalp'
                            env.APP_URL      = 'https://sankalp.mytechbytes.in'
                            env.BUILD_TAG    = "prd-${env.BUILD_NUMBER}"
                            break
                        default:
                            // Any other branch / PR → build only, never deploy
                            env.DEPLOY_ENV   = 'ci-only'
                            env.BUILD_TAG    = "pr-${env.BUILD_NUMBER}"
                    }
                }

                sh '''
                    echo "╔══════════════════════════════════════════════╗"
                    echo "  App     : ${APP_NAME}"
                    echo "  Branch  : ${BRANCH_NAME}"
                    echo "  Target  : ${DEPLOY_ENV}"
                    echo "  Build   : #${BUILD_NUMBER} (${BUILD_TAG})"
                    echo "╚══════════════════════════════════════════════╝"
                '''
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 1: Checkout
        // Clone source — branch resolved automatically by Multibranch.
        // ─────────────────────────────────────────────────────────────────────
        stage('Checkout') {
            steps {
                script {
                    def scmVars = checkout(scm)
                    env.GIT_COMMIT_SHORT = scmVars.GIT_COMMIT.take(7)
                }
                sh 'echo "  Commit  : ${GIT_COMMIT_SHORT}"'
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 2: Install
        // Reproducible install from package-lock.json.
        // ─────────────────────────────────────────────────────────────────────
        stage('Install') {
            steps {
                sh '''
                    echo "── Installing dependencies (npm ci) ──"
                    command -v node >/dev/null 2>&1 || { echo "✗ node not found on the agent PATH — install Node >= 18 on this Jenkins agent"; exit 1; }
                    command -v npm  >/dev/null 2>&1 || { echo "✗ npm not found on the agent PATH"; exit 1; }
                    node --version
                    npm --version
                    npm ci
                    echo "✓ Dependencies installed"
                '''
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 3: Build
        // Produce the static bundle in dist/ and sanity-check the output.
        // ─────────────────────────────────────────────────────────────────────
        stage('Build') {
            steps {
                sh '''
                    echo "── Building production bundle (${DEPLOY_ENV}) ──"
                    npm run build

                    echo "── Verifying build output ──"
                    test -f dist/index.html   || { echo "✗ dist/index.html missing"; exit 1; }
                    test -f dist/privacy.html || { echo "✗ dist/privacy.html missing"; exit 1; }
                    echo "✓ Build output verified"
                    ls -lh dist
                '''
            }
            post {
                success {
                    archiveArtifacts(
                        artifacts: 'dist/**',
                        allowEmptyArchive: false
                    )
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 4: Approval (production only)
        // CI builds automatically on main; deployment waits for a human.
        // develop deploys automatically.
        // ─────────────────────────────────────────────────────────────────────
        stage('Approval') {
            when {
                branch 'main'
            }
            steps {
                timeout(time: 24, unit: 'HOURS') {
                    input(
                        message: "Deploy ${BUILD_TAG} to production?",
                        ok: 'Deploy to Production'
                    )
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 5: Deploy
        // Simple rsync of the built dist/ to the target's web root.
        // --delete keeps the remote an exact mirror of the build.
        // Runs on the main branch only.
        // ─────────────────────────────────────────────────────────────────────
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                sshagent(['production-server-ssh']) {
                    sh '''
                        echo "── Deploying ${BUILD_TAG} to ${DEPLOY_ENV} (${TARGET_HOST}:${DEPLOY_PATH}) ──"
                        rsync -avz --delete \
                            -e "ssh -o StrictHostKeyChecking=no -o ConnectTimeout=30" \
                            dist/ \
                            ${PRODUCTION_USER}@${TARGET_HOST}:${DEPLOY_PATH}/
                        echo "✓ Deployed ${BUILD_TAG} to ${DEPLOY_ENV}"
                    '''
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 6: Smoke Test
        // Hits the site root up to 5 times after deploy, expecting HTTP 200.
        // ─────────────────────────────────────────────────────────────────────
        stage('Smoke Test') {
            when {
                branch 'main'
            }
            steps {
                sh '''
                    echo "── Post-deploy smoke test (${DEPLOY_ENV}) ──"
                    sleep 5

                    for i in 1 2 3 4 5; do
                        HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
                            ${APP_URL}/ \
                            --max-time 10 || echo "000")

                        echo "  Attempt ${i}: HTTP ${HTTP_STATUS}"

                        if [ "$HTTP_STATUS" = "200" ]; then
                            echo "✓ Smoke test passed — ${APP_URL}"
                            exit 0
                        fi

                        sleep 5
                    done

                    echo "✗ Smoke test failed after 5 attempts"
                    exit 1
                '''
            }
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Post Actions
    // ─────────────────────────────────────────────────────────────────────────
    post {

        success {
            script {
                def env_label = env.DEPLOY_ENV ?: env.BRANCH_NAME

                // Skip mail for ci-only branches that never deploy
                if (env.DEPLOY_ENV != 'ci-only') {
                    emailext(
                        subject: "✅ Sankalp [${env_label}] Deploy #${env.BUILD_NUMBER} — SUCCESS",
                        body: """
✅ Sankalp — Build & Deploy Successful

Job       : ${env.JOB_NAME}
Branch    : ${env.BRANCH_NAME}
Env       : ${env_label}
Build     : #${env.BUILD_NUMBER} (${env.BUILD_TAG})
Duration  : ${currentBuild.durationString}
App URL   : ${env.APP_URL}
Console   : ${env.BUILD_URL}console
                        """,
                        to: 'mytechbytes.official@gmail.com',
                        mimeType: 'text/plain'
                    )
                }
            }
        }

        failure {
            script {
                def env_label = env.DEPLOY_ENV ?: env.BRANCH_NAME
                emailext(
                    subject: "❌ Sankalp [${env_label}] Deploy #${env.BUILD_NUMBER} — FAILED",
                    body: """
❌ Sankalp — Pipeline Failed

Job     : ${env.JOB_NAME}
Branch  : ${env.BRANCH_NAME}
Env     : ${env_label}
Build   : #${env.BUILD_NUMBER}
Console : ${env.BUILD_URL}console

Check console output for details.
                    """,
                    to: 'mytechbytes.official@gmail.com',
                    mimeType: 'text/plain'
                )
            }
        }

        always {
            cleanWs()
        }
    }
}
