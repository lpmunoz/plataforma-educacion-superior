# Plataforma Digital de Educación Superior Virtual

## 1. Descripción del proyecto

Proyecto de arquitectura Cloud-Native para una plataforma
digital de educación superior virtual, desarrollado sobre
Amazon Web Services (AWS).

El objetivo es implementar una arquitectura escalable,
segura, resiliente y automatizada mediante prácticas
DevOps y DevSecOps.

## 2. Arquitectura tecnológica

### Infraestructura principal
- Amazon EKS
- AWS Fargate
- Amazon Aurora PostgreSQL
- Amazon ElastiCache
- Amazon S3
- Amazon CloudFront

### Subsistema de exámenes Serverless
- Amazon API Gateway
- AWS Lambda
- Amazon SQS
- Amazon DynamoDB
- Amazon CloudWatch

## 3. Funciones Lambda

- ExamIngestFunction
- ExamProcessorFunction
- ExamWorkerFunction

## 4. Automatización y DevOps

- GitHub
- GitHub Actions
- Terraform
- AWS IAM
- AWS CodeDeploy

## 5. Región de desarrollo

US East (Ohio) - us-east-2

## 6. Estrategia de despliegue

Se propone implementar despliegues progresivos
Canary mediante AWS CodeDeploy, con monitoreo
y reversión automática ante fallos.

## 7. Estructura del proyecto

- application/: código de las funciones Lambda.
- tests/: pruebas automatizadas.
- infrastructure/terraform/: infraestructura como código.
- infrastructure/sam/: plantillas de aplicaciones serverless.
- .github/workflows/: automatizaciones CI/CD.

## 8. Alcance de la actividad U4

La implementación amplía las actividades anteriores
U2 y U3, integrando automatización CI/CD, estrategias
de despliegue, escalabilidad, observabilidad,
seguridad DevSecOps y recuperación ante fallos.
