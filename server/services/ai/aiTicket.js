import mongoose from "mongoose";
import ticketService from "../ticketService.js";
import AIInteraction from "../../models/aiInteraction.model.js";
import ticketAnalysisService from "./ticketAnalysisService.js";
import generateResponse from "./responseGeneration.js";

async function createAnalysisTicket(ticketId, user) {
    if(!mongoose.Types.ObjectId.isValid(ticketId)){
        const error = new Error("Invalid ticket ID.");
        error.statusCode = 0 // 0 for awhile

        throw error
    }

    if(!user || (user.role !== 'agent' && user.role !== 'admin')){
        const error = new Error("You are not authorized to access this ticket.");
        error.statusCode =  403;

        throw error
    }

    const ticket = await ticketService.getTicket(user, ticketId);

    if(!ticket){
        const error = new Error("Ticket not found.");
        error.statusCode = 404;

        throw error
    }

    const aiResponse = await ticketAnalysisService.analyzeTicket(ticket);

    const suggestedResponse = await generateResponse(ticket, aiResponse);

    const response = await AIInteraction.create({
        ticket: ticket._id,
        requestedBy: user.sub,
        provider: 'gemini',
        model: 'gemini-3.5-flash-lite',
        analysis: {
            category: aiResponse.category,
            suggestedPriority: aiResponse.suggestedPriority,
            summary: aiResponse.summary,
            reasoning: aiResponse.reasoning
        },
        suggestedResponse: suggestedResponse.suggestedResponse,
        sources: suggestedResponse.articleUsed
    });

    return response;

}

async function getAnalysisTicket(id) {
    return await AIInteraction.findById(id);
}

async function updateFeedback(id, body, user){

    const ticket = await getAnalysisTicket(id);

    if(!ticket){
        const error = new Error("Ticket not found.");
        error.statusCode = 404;

        throw error
    }

    const { status, comment, finalResponse} = body;

    const updatedAiInteraction = await AIInteraction.findByIdAndUpdate(id, 
        {   
            $set: {
                feedback: 
                {
                    status: status,
                    comment: comment,
                    finalResponse: finalResponse
                },
                reviewedBy: user.sub, //change to authenticated user
                reviewedAt: new Date(),
            }
        },
        {
            returnDocument: 'after',
            runValidators: true,
        }
    );

    return updatedAiInteraction;

}

async function getStatus() {
    const aiInteractionFeedbackStatus = AIInteraction.find().select("feedback.status");

    // {
    //     "feedback.status": {
    //         $in: ['accepted', 'edited', 'rejected']
    //     }
    // }

    return aiInteractionFeedbackStatus;
}

export default {
    createAnalysisTicket,
    getAnalysisTicket,
    updateFeedback,
    getStatus,
};