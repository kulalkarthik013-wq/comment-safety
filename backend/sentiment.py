from transformers import pipeline


# Load model ONLY ONCE when backend starts
sentiment_analyzer = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english",
    device=-1
)


def analyze_sentiment(text: str):

    # Limit text length for faster processing
    text = text[:300]

    result = sentiment_analyzer(
        text,
        truncation=True,
        max_length=128
    )[0]

    label = result["label"].upper()
    confidence = round(result["score"] * 100, 2)

    if label == "POSITIVE":
        sentiment = "positive"

    elif label == "NEGATIVE":
        sentiment = "negative"

    else:
        sentiment = "neutral"

    return {
        "sentiment": sentiment,
        "confidence": confidence
    }