"""Manual synonym dictionary for MVP word matching."""

SYNONYMS: dict[str, set[str]] = {
    "bicycle": {"bike", "bicycles", "cycle"},
    "bike": {"bicycle", "cycles"},
    "car": {"automobile", "auto", "cars"},
    "automobile": {"car", "auto"},
    "phone": {"cellphone", "mobile", "telephone", "smartphone"},
    "cellphone": {"phone", "mobile", "telephone"},
    "airplane": {"plane", "aeroplane", "jet"},
    "plane": {"airplane", "aeroplane"},
    "flower": {"flowers", "bloom", "rose"},
    "guitar": {"guitars"},
    "house": {"home", "houses"},
    "home": {"house"},
    "dog": {"puppy", "dogs"},
    "cat": {"kitten", "cats"},
    "sun": {"sunny"},
    "moon": {"lunar"},
    "book": {"books"},
    "clock": {"watch", "time"},
    "camera": {"cameras"},
    "bridge": {"bridges"},
    "fish": {"fishes"},
    "apple": {"apples"},
    "tree": {"trees"},
    "star": {"stars"},
    "cup": {"mug", "cups"},
    "chair": {"chairs", "seat"},
}


def normalize(word: str) -> str:
    return word.strip().lower().replace("_", " ")


def words_match(expected: str, prediction: str) -> bool:
    a = normalize(expected)
    b = normalize(prediction)
    if a == b:
        return True
    if b in SYNONYMS.get(a, set()):
        return True
    if a in SYNONYMS.get(b, set()):
        return True
    return False
