"""
Sentiment Analysis Service.
Analyzes text sentiment using TextBlob.
"""

from textblob import TextBlob
from typing import Dict, Tuple


class SentimentService:
    """Service for analyzing text sentiment."""
    
    @staticmethod
    def analyze(text: str) -> Dict[str, any]:
        """
        Analyze sentiment of text.
        
        Args:
            text: Text to analyze
            
        Returns:
            Dictionary with sentiment label, score, and confidence
        """
        if not text.strip():
            return {
                "sentiment": "neutral",
                "score": 0.0,
                "confidence": 0.0
            }
        
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity  # -1 to 1
        subjectivity = blob.sentiment.subjectivity  # 0 to 1
        
        # Determine sentiment label
        if polarity > 0.1:
            sentiment = "positive"
        elif polarity < -0.1:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        # Confidence based on how far from neutral and subjectivity
        confidence = min(abs(polarity) * (1 + subjectivity), 1.0)
        
        return {
            "sentiment": sentiment,
            "score": round(polarity, 3),
            "confidence": round(confidence, 3)
        }
    
    @staticmethod
    def get_label_and_score(text: str) -> Tuple[str, float]:
        """
        Get just the sentiment label and score.
        
        Args:
            text: Text to analyze
            
        Returns:
            Tuple of (sentiment_label, score)
        """
        result = SentimentService.analyze(text)
        return result["sentiment"], result["score"]


# Global service instance
sentiment_service = SentimentService()
