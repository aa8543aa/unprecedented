package com.unprecedented.bikerisk;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.core.content.ContextCompat;
import java.util.Locale;

/**
 * 다른 앱(카카오맵 등) 위에도 실시간 속력·부상도·사망률·입원 비율을 띄우는 ForegroundService.
 */
public class OverlayService extends Service implements LocationListener {
    public static final String ACTION_START = "com.unprecedented.bikerisk.OVERLAY_START";
    public static final String ACTION_STOP = "com.unprecedented.bikerisk.OVERLAY_STOP";

    private static final String CHANNEL_ID = "bike_risk_overlay";
    private static final int NOTIFICATION_ID = 1001;

    private static volatile boolean running = false;

    public static boolean isRunning() {
        return running;
    }

    private WindowManager windowManager;
    private WindowManager.LayoutParams layoutParams;
    private View overlayView;
    private TextView speedView;
    private TextView badgeView;
    private TextView severityView;
    private TextView detailView;
    private LocationManager locationManager;
    private boolean listeningLocation = false;

    private double speedKmh = 0.0;
    private double riderKg = 70.0;
    private int riderAge = 39;
    private String bike = "road";
    private String target = "car";

    private boolean hasLocationPermission() {
        return (
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
        );
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            if (!hasLocationPermission()) {
                stopSelf();
                return;
            }
            try {
                startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            } catch (SecurityException e) {
                stopSelf();
                return;
            }
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
        running = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!running || (intent != null && ACTION_STOP.equals(intent.getAction()))) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (intent != null) {
            speedKmh = intent.getDoubleExtra("speedKmh", speedKmh);
            riderKg = intent.getDoubleExtra("riderKg", riderKg);
            riderAge = intent.getIntExtra("riderAge", riderAge);
            String b = intent.getStringExtra("bike");
            if (b != null) bike = b;
            String t = intent.getStringExtra("target");
            if (t != null) target = t;
        }
        if (Settings.canDrawOverlays(this)) {
            ensureOverlayView();
            render();
        }
        startLocationUpdates();
        return START_STICKY;
    }

    private void ensureOverlayView() {
        if (overlayView != null) return;
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);

        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;

        layoutParams = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        );
        layoutParams.gravity = Gravity.TOP | Gravity.START;
        layoutParams.x = dp(16);
        layoutParams.y = dp(96);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0xE60E1318);
        bg.setCornerRadius(dp(16));
        bg.setStroke(dp(1), 0x33FFFFFF);
        card.setBackground(bg);

        LinearLayout topRow = new LinearLayout(this);
        topRow.setOrientation(LinearLayout.HORIZONTAL);
        topRow.setGravity(Gravity.CENTER_VERTICAL);

        speedView = new TextView(this);
        speedView.setTextColor(0xFFFFFFFF);
        speedView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        speedView.setTypeface(null, android.graphics.Typeface.BOLD);

        badgeView = new TextView(this);
        badgeView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
        badgeView.setPadding(dp(6), dp(2), dp(6), dp(2));
        LinearLayout.LayoutParams badgeLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        badgeLp.setMarginStart(dp(6));
        badgeView.setLayoutParams(badgeLp);

        TextView closeBtn = new TextView(this);
        closeBtn.setText("✕");
        closeBtn.setTextColor(0xFFC9D2DB);
        closeBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        closeBtn.setPadding(dp(10), dp(2), dp(2), dp(2));
        closeBtn.setOnClickListener(v -> stopSelf());

        topRow.addView(speedView);
        topRow.addView(badgeView);
        topRow.addView(closeBtn);

        severityView = new TextView(this);
        severityView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        severityView.setTypeface(null, android.graphics.Typeface.BOLD);
        severityView.setPadding(0, dp(4), 0, dp(2));

        detailView = new TextView(this);
        detailView.setTextColor(0xFFC9D2DB);
        detailView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);

        card.addView(topRow);
        card.addView(severityView);
        card.addView(detailView);

        card.setOnTouchListener(new View.OnTouchListener() {
            private int startX, startY;
            private float touchX, touchY;
            private boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        startX = layoutParams.x;
                        startY = layoutParams.y;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        moved = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        float dx = event.getRawX() - touchX;
                        float dy = event.getRawY() - touchY;
                        if (Math.abs(dx) > dp(6) || Math.abs(dy) > dp(6)) {
                            moved = true;
                        }
                        int maxX = Math.max(0, getResources().getDisplayMetrics().widthPixels - v.getWidth());
                        int maxY = Math.max(0, getResources().getDisplayMetrics().heightPixels - v.getHeight());
                        layoutParams.x = Math.max(0, Math.min(maxX, startX + (int) dx));
                        layoutParams.y = Math.max(0, Math.min(maxY, startY + (int) dy));
                        if (windowManager != null && overlayView != null) {
                            windowManager.updateViewLayout(overlayView, layoutParams);
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved) {
                            target = RiskCalculator.nextTarget(target);
                            render();
                        }
                        return true;
                }
                return false;
            }
        });

        overlayView = card;
        windowManager.addView(overlayView, layoutParams);
    }

    private void render() {
        if (overlayView == null) return;
        RiskCalculator.Result res = RiskCalculator.evaluate(speedKmh, riderKg, riderAge, bike, target);
        speedView.setText(String.format(Locale.KOREA, "%d km/h", Math.round(speedKmh)));

        GradientDrawable badgeBg = new GradientDrawable();
        badgeBg.setCornerRadius(dp(99));
        if (speedKmh >= 25.0) {
            badgeView.setText("25↑");
            badgeView.setTextColor(0xFFDBEAFE);
            badgeBg.setColor(0x385BA4F5);
        } else {
            badgeView.setText("25기준");
            badgeView.setTextColor(0xFFAEB8C4);
            badgeBg.setColor(0x14FFFFFF);
        }
        badgeView.setBackground(badgeBg);

        severityView.setTextColor(res.toneColor);
        if (res.inRange) {
            severityView.setText(String.format(Locale.KOREA, "부상도 %.1f%%", res.severityPct));
        } else {
            severityView.setText("자료 범위 밖");
        }

        String hospText = res.hospitalizationPct != null
            ? String.format(Locale.KOREA, "%.1f%%", res.hospitalizationPct)
            : "—";
        String fatText = res.inRange
            ? RiskCalculator.formatFatality(res.fatalityPct)
            : "—";
        detailView.setText(String.format(Locale.KOREA, "%s ↻ · 사망 %s · 입원 %s", res.targetLabel, fatText, hospText));
    }

    private void startLocationUpdates() {
        if (listeningLocation) return;
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        try {
            if (locationManager == null) {
                locationManager = (LocationManager) getSystemService(LOCATION_SERVICE);
            }
            if (locationManager != null && locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                locationManager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this);
                listeningLocation = true;
            }
        } catch (SecurityException ignored) {
        }
    }

    @Override
    public void onLocationChanged(Location location) {
        if (location.hasSpeed()) {
            speedKmh = Math.max(0.0, location.getSpeed() * 3.6);
            render();
        }
    }

    private int dp(int value) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics()));
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "주행 위험도 오버레이", NotificationManager.IMPORTANCE_LOW);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    private Notification buildNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, openIntent, PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);
        return b
            .setContentTitle("자전거 충돌 위험 오버레이 실행 중")
            .setContentText("다른 앱 위에 현재 속력과 위험도를 표시하고 있습니다.")
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .setContentIntent(pi)
            .setOngoing(true)
            .build();
    }

    @Override
    public void onDestroy() {
        running = false;
        listeningLocation = false;
        super.onDestroy();
        if (locationManager != null) {
            locationManager.removeUpdates(this);
            locationManager = null;
        }
        if (windowManager != null && overlayView != null) {
            windowManager.removeView(overlayView);
            overlayView = null;
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
