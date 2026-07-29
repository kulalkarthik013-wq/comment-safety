import re
import unicodedata

from sentiment import analyze_sentiment

from bad_words import (
    ENGLISH_BAD_WORDS,
    KANNADA_BAD_WORDS,
    ROMANIZED_KANNADA_TULU_BAD_WORDS,
)


# ============================================================
# COMBINE ALL BAD WORD LISTS
# ============================================================

BAD_WORDS = (
    ENGLISH_BAD_WORDS
    | KANNADA_BAD_WORDS
    | ROMANIZED_KANNADA_TULU_BAD_WORDS
)


# ============================================================
# SPAM PHRASES
# ============================================================

SPAM_WORDS = {
    "free money",
    "click here",
    "buy now",
    "visit my website",
    "limited offer",
    "earn money fast",
}


# ============================================================
# TEXT NORMALIZATION
# ============================================================

def normalize_text(text: str):

    text = unicodedata.normalize("NFKC", text)

    text = text.lower()

    # Remove zero-width characters
    text = re.sub(
        r"[\u200b-\u200f\u2060\ufeff]",
        "",
        text
    )

    # Convert punctuation between words to spaces
    text = re.sub(
        r"[._\-*]+",
        " ",
        text
    )

    # Remove extra spaces
    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text.strip()


# ============================================================
# BAD WORD DETECTION
# English + Kannada + Romanized Kannada/Tulu
# ============================================================

def contains_bad_words(text: str):

    normalized_text = normalize_text(text)

    found_words = []

    for word in BAD_WORDS:

        normalized_word = normalize_text(word)

        pattern = (
            r"(?<![a-zA-Z])"
            + re.escape(normalized_word)
            + r"(?![a-zA-Z])"
        )

        if re.search(pattern, normalized_text):

            found_words.append(word)

    return found_words


# ============================================================
# SPAM DETECTION
# ============================================================

def detect_spam(text: str):

    normalized_text = normalize_text(text)

    reasons = []

    # Spam phrases
    for phrase in SPAM_WORDS:

        normalized_phrase = normalize_text(phrase)

        if normalized_phrase in normalized_text:

            reasons.append(
                "Promotional or spam content detected"
            )

    # URL detection
    urls = re.findall(
        r"https?://\S+|www\.\S+",
        normalized_text
    )

    if len(urls) >= 2:

        reasons.append(
            "Too many links detected"
        )

    # Repeated characters
    if re.search(r"(.)\1{5,}", text):

        reasons.append(
            "Excessive repeated characters"
        )

    return reasons


# ============================================================
# EXCESSIVE CAPITAL LETTERS
# ============================================================

def detect_excessive_caps(text: str):

    letters = [
        char
        for char in text
        if char.isalpha()
    ]

    if len(letters) < 5:
        return False

    uppercase = sum(
        1
        for char in letters
        if char.isupper()
    )

    percentage = (
        uppercase / len(letters)
    ) * 100

    return percentage >= 80


# ============================================================
# SPECIAL CHARACTER SPAM
# ============================================================

def detect_special_character_spam(text: str):

    if len(text) < 8:
        return False

    special_characters = sum(
        1
        for char in text
        if not char.isalnum()
        and not char.isspace()
    )

    percentage = (
        special_characters / len(text)
    ) * 100

    return percentage >= 40


# ============================================================
# MAIN MODERATION FUNCTION
# ============================================================
def is_obviously_safe(text: str):
    """
    Quickly identify comments that are clearly safe.
    This avoids running the slower AI sentiment model
    for simple positive/neutral comments.
    """

    normalized = normalize_text(text)

    safe_phrases = {
        "good",
        "great",
        "nice",
        "beautiful",
        "beautifully",
        "excellent",
        "awesome",
        "amazing",
        "very good",
        "very nice",
        "thank you",
        "thanks",
        "well done",
        "good job",
        "keep it up",
        "love this",
        "i like this",
        "looks good",
        "looks nice",
        "very beautiful",
        "idu thumba chennagide",
        "tumba chennagide",
        "thumba chennagide",
        "chennagide",
    }

    # Exact safe phrase
    if normalized in safe_phrases:
        return True

    return False

def moderate_comment(text: str):

    score = 0
    reasons = []

    # ========================================================
    # 1. BAD WORD CHECK - VERY FAST
    # ========================================================

    bad_words = contains_bad_words(text)

    print("COMMENT:", text)
    print("FOUND BAD WORDS:", bad_words)

    if bad_words:

        return {
            "score": 100,
            "category": "abusive",
            "status": "blocked",
            "reasons": [
                "Inappropriate language detected"
            ],
            "sentiment": "negative",
            "sentiment_confidence": 100
        }

    # ========================================================
    # 2. SPAM CHECK - VERY FAST
    # ========================================================

    spam_reasons = detect_spam(text)

    if spam_reasons:

        return {
            "score": 100,
            "category": "spam",
            "status": "blocked",
            "reasons": spam_reasons,
            "sentiment": "neutral",
            "sentiment_confidence": 0
        }

    # ========================================================
    # 3. CAPS CHECK
    # ========================================================

    if detect_excessive_caps(text):

        score += 15

        reasons.append(
            "Excessive uppercase letters"
        )

    # ========================================================
    # 4. SPECIAL CHARACTER CHECK
    # ========================================================

    if detect_special_character_spam(text):

        score += 15

        reasons.append(
            "Excessive special characters"
        )

    # ========================================================
    # 5. OBVIOUSLY SAFE COMMENT
    # Don't waste AI processing
    # ========================================================

    if is_obviously_safe(text):

        return {
            "score": 0,
            "category": "safe",
            "status": "approved",
            "reasons": [],
            "sentiment": "positive",
            "sentiment_confidence": 99
        }

    # ========================================================
    # 6. AI SENTIMENT
    # Only uncertain comments reach here
    # ========================================================

    sentiment_result = analyze_sentiment(text)

    sentiment = sentiment_result["sentiment"]
    sentiment_confidence = sentiment_result["confidence"]

    print("SENTIMENT:", sentiment)
    print("CONFIDENCE:", sentiment_confidence)

    # ========================================================
    # 7. STRONG NEGATIVE SENTIMENT
    # ========================================================

    if (
        sentiment == "negative"
        and sentiment_confidence >= 85
    ):

        return {
            "score": 100,
            "category": "negative",
            "status": "blocked",
            "reasons": [
                "Strong negative sentiment detected"
            ],
            "sentiment": sentiment,
            "sentiment_confidence": sentiment_confidence
        }

    # ========================================================
    # 8. FINAL DECISION
    # ========================================================

    score = min(score, 100)

    if score >= 31:

        status = "warning"
        category = "inappropriate"

    else:

        status = "approved"
        category = "safe"

    return {
        "score": score,
        "category": category,
        "status": status,
        "reasons": list(set(reasons)),
        "sentiment": sentiment,
        "sentiment_confidence": sentiment_confidence
    }