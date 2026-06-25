import random
import time

def predict_sign_from_image(image_base64: str):
    """
    Mock AI service. In a real app, this would use MediaPipe/TensorFlow
    to extract hand landmarks and classify the sign language gesture.
    """
    # returning random predictions for demo purposes
    # A real model would decode base64, convert to cv2 image, run MediaPipe, then pass landmarks to TF model.
    phrases = ["Hello", "How are you?", "Thank you", "Yes", "No", "Please", "Emergency", "Need Doctor"]
    
    return {
        "text": random.choice(phrases),
        "confidence": round(random.uniform(0.7, 0.99), 2)
    }

def process_speech(audio_data: str):
    """
    Mock Speech-to-Text service.
    """
    return "This is a transcribed text from the mock speech-to-text service."
