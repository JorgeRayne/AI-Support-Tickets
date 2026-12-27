const allowedStatuses = ["accepted", "edited", "rejected"];

function validateFeedback(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        const error = new Error("Invalid request body.");
        error.statusCode = 400;
        throw error;
    }

    const { status, comment, finalResponse } = body;

    if (!allowedStatuses.includes(status)) {
        const error = new Error("Invalid feedback status.");
        error.statusCode = 400;
        throw error;
    }

    if (comment !== undefined && typeof comment !== "string") {
        const error = new Error("Comment must be a string.");
        error.statusCode = 400;
        throw error;
    }

    if (finalResponse !== undefined && typeof finalResponse !== "string") {
        const error = new Error("Final response must be a string.");
        error.statusCode = 400;
        throw error;
    }

    if (status === "edited" && !finalResponse?.trim()) {
        const error = new Error("An edited response is required.");
        error.statusCode = 400;
        throw error;
    }

    if (status === "rejected" && !comment?.trim()) {
        const error = new Error("A rejection comment is required.");
        error.statusCode = 400;
        throw error;
    }

    return true;
}

export default validateFeedback;