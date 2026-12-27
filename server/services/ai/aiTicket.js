import mongoose, { Mongoose } from "mongoose";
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

    if(Mongoose.Types.ObjectId.isValid(id)) {
        const error = new Error("Invalid AI Interaction ID.");
        error.statusCode = 400;
        throw error;
    }

    const interaction = await AIInteraction.findById(id);

    if(!interaction){
        const error = new Error("AI Interaction not found.");
        error.statusCode = 404;

        throw error
    }

    const ticket = await ticketService.getTicket(user, interaction.ticket);

    if (!ticket) {
        const error = new Error("You are not authorized to access this ticket.");
        error.statusCode = 403;
        throw error;
    }

    if(interaction.feedback.status !== "pending") {
        const error = new Error("Feedback has already been submitted.");
        error.statusCode = 409;
        throw error;
    }

    
    const { status, comment, finalResponse} = body;

    let responseToSave = null;

    if (status === "accepted") {
        responseToSave = interaction.suggestedResponse;
    }

    if (status === "edited") {
        responseToSave = finalResponse.trim();
    }

    if (status === "rejected") {
        responseToSave = null;
    }

    const updatedInteraction = await AIInteraction.findByIdAndUpdate(
        {
            id,
            "feedback.status" : "pending",
        }, 
        {   
            "feedback.status": status,
            "feedback.comment": comment,
            "feedback.reviewedBy": user.sub,
            "feedback.reviewedAt": new Date(),
            "feedback.finalResponse": responseToSave
        },
        {
            returnDocument: 'after',
            runValidators: true,
        }
    );

    if (!updatedInteraction) {
        const error = new Error("Feedback has already been submitted.");
        error.statusCode = 409;
        throw error;
    }

    return updatedInteraction;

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