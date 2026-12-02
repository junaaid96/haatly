package dev.haatly.media;

/** Generates original SVG product artwork (no third-party images or licences required). */
public final class ProductArt {
    private ProductArt() {
    }

    public static String svg(String emoji, String accent, String accent2, int variant) {
        var angle = variant == 0 ? "x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"" : "x1=\"1\" y1=\"0\" x2=\"0\" y2=\"1\"";
        var size = variant == 0 ? 300 : 230;
        var y = variant == 0 ? 470 : 450;
        var rotate = variant == 0 ? "" : " transform=\"rotate(-12 400 380)\"";
        return """
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
                  <defs>
                    <linearGradient id="bg" %s>
                      <stop offset="0" stop-color="%s"/>
                      <stop offset="1" stop-color="%s"/>
                    </linearGradient>
                    <radialGradient id="glow" cx="0.5" cy="0.45" r="0.5">
                      <stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/>
                      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
                    </radialGradient>
                    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1.6" fill="#ffffff" opacity="0.18"/>
                    </pattern>
                  </defs>
                  <rect width="800" height="800" fill="url(#bg)"/>
                  <rect width="800" height="800" fill="url(#dots)"/>
                  <circle cx="650" cy="140" r="190" fill="#ffffff" opacity="0.10"/>
                  <circle cx="110" cy="720" r="240" fill="#ffffff" opacity="0.08"/>
                  <circle cx="400" cy="380" r="260" fill="url(#glow)"/>
                  <ellipse cx="400" cy="615" rx="180" ry="24" fill="#000000" opacity="0.16"/>
                  <text x="400" y="%d" font-size="%d" text-anchor="middle"%s
                        font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">%s</text>
                </svg>
                """.formatted(angle, accent2, accent, y, size, rotate, emoji);
    }
}
