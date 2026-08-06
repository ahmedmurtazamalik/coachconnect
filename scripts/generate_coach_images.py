#!/usr/bin/env python3
import os
from PIL import Image, ImageDraw, ImageFont

# Define fonts
FONT_BOLD_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

# Coach dataset (12 coaches matching Prisma seed data)
COACHES = [
    ("Maya Brooks", "MB", ["Basketball"]),
    ("Marcus Reed", "MR", ["Basketball", "Strength"]),
    ("Priya Shah", "PS", ["Running"]),
    ("Elena Ruiz", "ER", ["Strength"]),
    ("Jordan Kim", "JK", ["Basketball"]),
    ("Noah Williams", "NW", ["Running"]),
    ("Aisha Grant", "AG", ["Strength"]),
    ("Leo Martin", "LM", ["Basketball"]),
    ("Sienna Patel", "SP", ["Strength"]),
    ("Owen Clarke", "OC", ["Running"]),
    ("Fatima Hassan", "FH", ["Basketball"]),
    ("Theo Bennett", "TB", ["Strength", "Running"]),
]

# Palettes (bg_color, accent_color)
PALETTES = [
    ((23, 63, 54), (216, 232, 193)),   # 01 & 07: Dark Teal / Sage
    ((103, 60, 44), (243, 205, 156)),  # 02 & 08: Terracotta / Warm Cream
    ((38, 60, 99), (199, 220, 249)),   # 03 & 09: Navy / Ice Blue
    ((73, 55, 95), (225, 207, 245)),   # 04 & 10: Purple / Soft Lavender
    ((128, 79, 46), (248, 211, 167)),  # 05 & 11: Amber / Peach
    ((35, 75, 85), (195, 224, 228)),   # 06 & 12: Slate Teal / Soft Mint
]

CANVAS_WIDTH = 960
CANVAS_HEIGHT = 640
BORDER_INSET = 56
BORDER_RIGHT = CANVAS_WIDTH - BORDER_INSET  # 904px
MIN_REQUIRED_SPACING = 16
MAX_SAFE_RIGHT = BORDER_RIGHT - MIN_REQUIRED_SPACING  # 888px

def generate_coach_image(index, name, initials, sports, output_dir):
    bg_color, accent_color = PALETTES[(index - 1) % 6]
    text_white = (255, 255, 255)

    img = Image.new("RGB", (CANVAS_WIDTH, CANVAS_HEIGHT), color=bg_color)
    draw = ImageDraw.Draw(img)

    # 1. Inner rounded border frame (inset 56px, stroke 4px, radius 24px)
    draw.rounded_rectangle(
        [BORDER_INSET, BORDER_INSET, BORDER_RIGHT, CANVAS_HEIGHT - BORDER_INSET],
        radius=24,
        outline=accent_color,
        width=4
    )

    # 2. Avatar circle & centered initials
    draw.ellipse([105, 105, 379, 379], fill=accent_color)
    f_init = get_font(FONT_BOLD_PATH, 86)
    bbox_i = f_init.getbbox(initials)
    w_i, h_i = bbox_i[2] - bbox_i[0], bbox_i[3] - bbox_i[1]
    draw.text((242 - w_i / 2 - bbox_i[0], 242 - h_i / 2 - bbox_i[1]), initials, fill=bg_color, font=f_init)

    # 3. Name, Sport Label, Divider Line, Tagline
    f_name = get_font(FONT_BOLD_PATH, 36)
    draw.text((450, 180), name, fill=text_white, font=f_name)

    sport_label = " · ".join(s.upper() for s in sports)
    f_sport = get_font(FONT_BOLD_PATH, 18)
    draw.text((450, 250), sport_label, fill=accent_color, font=f_sport)

    draw.line([(450, 310), (820, 310)], fill=accent_color, width=4)

    tagline_text = "Local coaching · practical progress"
    f_tagline = get_font(FONT_BOLD_PATH, 18)
    draw.text((450, 345), tagline_text, fill=text_white, font=f_tagline)

    # Verify tagline bounds
    tagline_bbox = draw.textbbox((450, 345), tagline_text, font=f_tagline)
    right_edge = tagline_bbox[2]
    clear_spacing = BORDER_RIGHT - right_edge

    if clear_spacing < MIN_REQUIRED_SPACING:
        raise ValueError(
            f"Coach {index:02d}: Tagline right edge {right_edge}px violates minimum clear spacing "
            f"({clear_spacing}px < {MIN_REQUIRED_SPACING}px)"
        )

    # 4. COACHCONNECT DEMO label
    f_demo = get_font(FONT_BOLD_PATH, 16)
    draw.text((105, 456), "COACHCONNECT DEMO", fill=accent_color, font=f_demo)

    # Save image
    output_path = os.path.join(output_dir, f"coach-{index:02d}.jpg")
    img.save(output_path, quality=95)
    return output_path, (CANVAS_WIDTH, CANVAS_HEIGHT), right_edge, clear_spacing

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(script_dir, ".."))
    output_dir = os.path.join(project_root, "public", "coaches")
    os.makedirs(output_dir, exist_ok=True)

    print(f"Generating 12 coach images into {output_dir}...")
    for idx, (name, initials, sports) in enumerate(COACHES, start=1):
        path, size, right_edge, spacing = generate_coach_image(idx, name, initials, sports, output_dir)
        print(f"Generated coach-{idx:02d}.jpg: size={size[0]}x{size[1]}, tagline_right={right_edge}px, spacing={spacing}px (>= 16px safe-area limit)")

if __name__ == "__main__":
    main()
