import { describe, it, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { mockClient } from "aws-sdk-client-mock";

import {
    DynamoDBDocumentClient,
    PutCommand
} from "@aws-sdk/lib-dynamodb";

import {
    handler
} from "../../application/ExamProcessorFunction/index.mjs";

const dynamoMock = mockClient(DynamoDBDocumentClient);

describe("ExamProcessorFunction", () => {

    beforeEach(() => {
        dynamoMock.reset();
    });

    after(() => {
        dynamoMock.restore();
    });

    it("debe guardar correctamente una respuesta en DynamoDB", async () => {

        dynamoMock.on(PutCommand).resolves({});

        const respuesta = {
            studentId: "EST001",
            examId: "EXAM001",
            questionId: "PREG001",
            answer: "Respuesta de prueba"
        };

        const resultado = await handler({
            Records: [
                {
                    messageId: "MSG001",
                    body: JSON.stringify(respuesta)
                }
            ]
        });

        assert.equal(resultado.status, "Batch processed successfully");

        const llamadas = dynamoMock.commandCalls(PutCommand);

        assert.equal(llamadas.length, 1);

        const item = llamadas[0].args[0].input.Item;

        assert.equal(item.submissionId, "EST001#EXAM001#PREG001");
        assert.equal(item.studentId, "EST001");
        assert.equal(item.examId, "EXAM001");
        assert.equal(item.questionId, "PREG001");
        assert.equal(item.answer, "Respuesta de prueba");
        assert.ok(!Number.isNaN(Date.parse(item.submittedAt)));

        assert.equal(
            llamadas[0].args[0].input.TableName,
            "ExamSubmissions"
        );
    });

    it("debe procesar correctamente un lote de dos respuestas", async () => {

        dynamoMock.on(PutCommand).resolves({});

        const resultado = await handler({
            Records: [
                {
                    messageId: "MSG001",
                    body: JSON.stringify({
                        studentId: "EST001",
                        examId: "EXAM001",
                        questionId: "PREG001",
                        answer: "Respuesta 1"
                    })
                },
                {
                    messageId: "MSG002",
                    body: JSON.stringify({
                        studentId: "EST002",
                        examId: "EXAM001",
                        questionId: "PREG002",
                        answer: "Respuesta 2"
                    })
                }
            ]
        });

        assert.equal(resultado.status, "Batch processed successfully");

        const llamadas = dynamoMock.commandCalls(PutCommand);

        assert.equal(llamadas.length, 2);
    });

    it("debe propagar el error cuando DynamoDB falla", async () => {

        dynamoMock.on(PutCommand).rejects(
            new Error("Error simulado de DynamoDB")
        );

        await assert.rejects(
            handler({
                Records: [
                    {
                        messageId: "MSG003",
                        body: JSON.stringify({
                            studentId: "EST003",
                            examId: "EXAM001",
                            questionId: "PREG003",
                            answer: "Respuesta de prueba"
                        })
                    }
                ]
            }),
            /Error simulado de DynamoDB/
        );
    });

});
