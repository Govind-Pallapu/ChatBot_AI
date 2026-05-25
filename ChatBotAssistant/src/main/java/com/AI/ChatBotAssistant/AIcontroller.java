package com.AI.ChatBotAssistant;

import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.google.genai.GoogleGenAiChatOptions;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "*")
@RestController
public class AIcontroller {

	private final ChatModel chatModel;

	public AIcontroller(ChatModel chatModel) {
		this.chatModel = chatModel;
	}

	@GetMapping("ai/generate")
	public String generate(
			@RequestParam(value = "message", defaultValue = "Tell me a fun fact about Java") String message) {
		try {
			
			GoogleGenAiChatOptions options = GoogleGenAiChatOptions.builder()
					.model("gemini-2.5-flash") 
					.build();
			
			Prompt prompt = new Prompt(message, options);
			
			
			return chatModel.call(prompt).getResult().getOutput().getText();
		} catch (Exception e) {
			e.printStackTrace();
			return "Error jarigindhi: " + e.getMessage();
		}
	}
}







