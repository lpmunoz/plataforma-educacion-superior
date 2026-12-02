
import { describe, it, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { mockClient } from "aws-sdk-client-mock";

import {
    SQSClient,
    SendMessageCommand
} from "@aws-sdk/client-sqs";

import { handler } from "../../application/ExamIngestFunction/index.mjs";

const sqsMock = mockClient(SQSClient);

describe("ExamIngestFunction", () => {

    beforeEach(() => {
        sqsMock.reset();
        process.env.QUEUE_URL = "https://sqs.test.amazonaws.com/test/queue";
    });

    after(() => {
        sqsMock.restore();
        delete process.env.QUEUE_URL;
    });

    it("debe recibir una respuesta y enviarla a SQS", async () => {

        const respuesta = {
            studentId: "EST001",
            examId: "EXAM001",
            questionId: "PREG001",
            answer: "Respuesta de prueba"
        };

        sqsMock.on(SendMessageCommand).resolves({
            MessageId: "mensaje-prueba-001"
        });

        const resultado = await handler({
            body: JSON.stringify(respuesta)
        });

        assert.equal(resultado.statusCode, 200);

        const body = JSON.parse(resultado.body);

        assert.equal(body.status, "ACK");
        assert.deepEqual(body.dataReceived, respuesta);

        const llamadas = sqsMock.commandCalls(SendMessageCommand);

        assert.equal(llamadas.length, 1);
        assert.equal(
            llamadas[0].args[0].input.QueueUrl,
            process.env.QUEUE_URL
        );
    });

    it("debe devolver error cuando SQS falla", async () => {

        sqsMock.on(SendMessageCommand).rejects(
            new Error("Error simulado de SQS")
        );

        const resultado = await handler({
            body: JSON.stringify({
                studentId: "EST002",
                examId: "EXAM001",
                questionId: "PREG002",
                answer: "Otra respuesta"
            })
        });

        assert.equal(resultado.statusCode, 500);

        const body = JSON.parse(resultado.body);

        assert.equal(body.error, "Error simulado de SQS");
    });

    it("debe rechazar la ejecución si falta QUEUE_URL", async () => {

        delete process.env.QUEUE_URL;

        const resultado = await handler({
            body: JSON.stringify({
                studentId: "EST003"
            })
        });

        assert.equal(resultado.statusCode, 500);

        const body = JSON.parse(resultado.body);

        assert.match(body.error, /QUEUE_URL/);
    });

});

