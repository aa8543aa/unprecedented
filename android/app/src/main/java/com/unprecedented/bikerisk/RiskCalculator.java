package com.unprecedented.bikerisk;

import java.util.Locale;
import java.util.Map;

/**
 * src/engine/model.ts 및 src/engine/hospitalization.ts와 동일한 상수·보간식으로
 * 백그라운드 오버레이 서비스에서도 실시간 위험도를 계산한다.
 */
final class RiskCalculator {
    private static final double MPH_TO_KMH = 1.609344;
    private static final double KNOT_STEP_KMH = 2.0;
    private static final double KNOT_MAX_KMH = 100.0;
    private static final double LOW_SPEED_KMH = 10.0;
    private static final double REFERENCE_CAR_KG = 1500.0;
    private static final int MIN_AGE = 15;
    private static final int MAX_AGE = 100;

    static final String[] TARGET_ORDER = { "pedestrian", "bicycle", "motorcycle", "car", "truck" };

    private static final Map<String, Double> BIKE_KG = Map.of(
        "road", 9.0,
        "mtb", 13.0,
        "ebike", 22.0,
        "shared", 18.0
    );

    private static final Map<String, double[]> TARGET_PRESET = Map.of(
        "pedestrian", new double[] { 70.0, 5.0 },
        "bicycle", new double[] { 85.0, 18.0 },
        "motorcycle", new double[] { 250.0, 40.0 },
        "car", new double[] { 1500.0, 30.0 },
        "truck", new double[] { 12000.0, 30.0 }
    );

    private static final Map<String, String> TARGET_NAME = Map.of(
        "pedestrian", "보행자",
        "bicycle", "자전거",
        "motorcycle", "오토바이",
        "car", "승용차",
        "truck", "트럭"
    );

    // NEISS 1,534건 (docs/research/data/model-hospitalization-knots.csv)
    private static final double[] HOSP_MEDIAN_KMH = { 16.1, 24.1, 32.2, 40.2, 48.3, 64.4 };
    private static final double[] HOSP_RATE_PCT = { 12.0, 14.5, 17.9, 22.7, 24.2, 36.0 };

    static final class Result {
        final boolean inRange;
        final double severityPct;
        final double fatalityPct;
        final Double hospitalizationPct;
        final String targetLabel;
        final int toneColor;

        Result(boolean inRange, double severityPct, double fatalityPct, Double hospitalizationPct, String targetLabel, int toneColor) {
            this.inRange = inRange;
            this.severityPct = severityPct;
            this.fatalityPct = fatalityPct;
            this.hospitalizationPct = hospitalizationPct;
            this.targetLabel = targetLabel;
            this.toneColor = toneColor;
        }
    }

    private static double logit(double b0, double bSpeed, double bAge, double speed, double age) {
        return 1.0 / (1.0 + Math.exp(-(b0 + bSpeed * speed + bAge * age)));
    }

    private static double interpolateCyclistCurve(double b0, double bSpeed, double bAge, double v, int age) {
        int i = (int) Math.min(49, Math.max(0, Math.floor(v / KNOT_STEP_KMH)));
        double v0 = i * KNOT_STEP_KMH;
        double v1 = (i + 1) * KNOT_STEP_KMH;
        double y0 = logit(b0, bSpeed, bAge, v0, age);
        double y1 = logit(b0, bSpeed, bAge, v1, age);
        double t = (v - v0) / KNOT_STEP_KMH;
        return y0 + t * (y1 - y0);
    }

    static Double hospitalizationPct(double speedKmh) {
        double minKmh = 1.0 * MPH_TO_KMH;
        double maxKmh = 60.0 * MPH_TO_KMH;
        if (!(speedKmh >= minKmh && speedKmh <= maxKmh)) return null;
        if (speedKmh <= HOSP_MEDIAN_KMH[0]) return HOSP_RATE_PCT[0];
        for (int i = 1; i < HOSP_MEDIAN_KMH.length; i++) {
            if (speedKmh <= HOSP_MEDIAN_KMH[i]) {
                double t = (speedKmh - HOSP_MEDIAN_KMH[i - 1]) / (HOSP_MEDIAN_KMH[i] - HOSP_MEDIAN_KMH[i - 1]);
                return HOSP_RATE_PCT[i - 1] + t * (HOSP_RATE_PCT[i] - HOSP_RATE_PCT[i - 1]);
            }
        }
        return HOSP_RATE_PCT[HOSP_RATE_PCT.length - 1];
    }

    static String nextTarget(String current) {
        for (int i = 0; i < TARGET_ORDER.length; i++) {
            if (TARGET_ORDER[i].equals(current)) {
                return TARGET_ORDER[(i + 1) % TARGET_ORDER.length];
            }
        }
        return "car";
    }

    static String formatFatality(double fatalityPct) {
        return fatalityPct < 0.1 ? "0.1% 미만" : String.format(Locale.KOREA, "%.1f%%", fatalityPct);
    }

    static Result evaluate(double speedKmh, double riderKg, int riderAge, String bike, String target) {
        double bikeKg = BIKE_KG.getOrDefault(bike, 9.0);
        double[] tPreset = TARGET_PRESET.getOrDefault(target, TARGET_PRESET.get("car"));
        String tName = TARGET_NAME.getOrDefault(target, "승용차");

        Double hosp = hospitalizationPct(speedKmh);
        if (riderAge < MIN_AGE || riderAge > MAX_AGE) {
            return new Result(false, 0, 0, hosp, tName, 0xFFE64A4A);
        }

        double myKg = riderKg + bikeKg;
        double targetKg = tPreset[0];
        double closing = Math.max(0.0, speedKmh) + tPreset[1];
        double dvRatio = (closing * targetKg / (myKg + targetKg)) / (1.0 * REFERENCE_CAR_KG / (myKg + REFERENCE_CAR_KG));

        if (dvRatio > KNOT_MAX_KMH + 1e-9) {
            return new Result(false, 0, 0, hosp, tName, 0xFFE64A4A);
        }

        double v = Math.min(KNOT_MAX_KMH, Math.max(0.0, dvRatio));
        double ramp = Math.min(1.0, v / LOW_SPEED_KMH);
        double moderate = ramp * interpolateCyclistCurve(-3.231, 0.052, 0.019, v, riderAge);
        double serious = Math.min(moderate, ramp * interpolateCyclistCurve(-7.467, 0.079, 0.047, v, riderAge));
        double fatal = Math.min(serious, ramp * interpolateCyclistCurve(-10.674, 0.1, 0.053, v, riderAge));

        // model.ts와 동일하게 단계와 색은 1차 반올림 전 원값으로 정한다 (이중 반올림 방지)
        double rawSeverityPct = (100.0 * (moderate + serious + fatal)) / 3.0;
        long levelPct = Math.round(rawSeverityPct);
        double severityPct = Math.round(rawSeverityPct * 10.0) / 10.0;
        double fatalityPct = Math.round((fatal * 100.0) * 10.0) / 10.0;

        int color;
        if (levelPct <= 14) color = 0xFF4EA8DE;
        else if (levelPct <= 34) color = 0xFFF6C445;
        else if (levelPct <= 59) color = 0xFFF28C38;
        else color = 0xFFE64A4A;

        return new Result(true, severityPct, fatalityPct, hosp, tName, color);
    }
}
