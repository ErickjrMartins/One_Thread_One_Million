package com.onethreadonemillion.game;

import android.app.Activity;
import android.app.AlertDialog;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.android.billingclient.api.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.interstitial.*;
import com.google.android.gms.ads.rewarded.*;
import java.util.ArrayList;
import java.util.List;

/** Optional debug adapter. Google sample units only. Billing can only query the catalog. */
final class Sandbox {
    private final Activity owner;
    private final WebView web;
    private BillingClient billing;
    private AdView banner;
    private AlertDialog dialog;
    private boolean closed, busy;
    private int request;

    Sandbox(Activity owner, WebView web) {
        this.owner = owner;
        this.web = web;
        web.addJavascriptInterface(this, "GoogleLab");
    }

    @JavascriptInterface public void test(String format, int id) {
        owner.runOnUiThread(() -> {
            if (closed || busy || owner.isFinishing() ||
                    !"https://appassets.androidplatform.net/assets/index.html".equals(web.getUrl())) return;
            busy = true;
            request = id;
            if ("catalog".equals(format)) queryCatalog();
            else MobileAds.initialize(owner, status -> owner.runOnUiThread(() -> show(format)));
        });
    }

    private void finish(boolean success) {
        if (closed || !busy) return;
        busy = false;
        web.evaluateJavascript("window.ShopLab && ShopLab.complete(" + request + "," + success + ")", null);
    }

    private boolean foreground() {
        return !closed && !owner.isFinishing() && owner.hasWindowFocus();
    }

    private void show(String format) {
        if (!foreground()) { finish(false); return; }
        AdRequest ad = new AdRequest.Builder().build();
        if ("rewarded".equals(format)) {
            RewardedAd.load(owner, "ca-app-pub-3940256099942544/5224354917", ad, new RewardedAdLoadCallback() {
                @Override public void onAdFailedToLoad(LoadAdError error) { finish(false); }
                @Override public void onAdLoaded(RewardedAd video) {
                    if (!foreground()) { finish(false); return; }
                    Result result = new Result();
                    video.setFullScreenContentCallback(result);
                    video.show(owner, item -> result.earned = true);
                }
            });
        } else if ("interstitial".equals(format)) {
            InterstitialAd.load(owner, "ca-app-pub-3940256099942544/1033173712", ad, new InterstitialAdLoadCallback() {
                @Override public void onAdFailedToLoad(LoadAdError error) { finish(false); }
                @Override public void onAdLoaded(InterstitialAd video) {
                    if (!foreground()) { finish(false); return; }
                    Result result = new Result();
                    result.earned = true;
                    video.setFullScreenContentCallback(result);
                    video.show(owner);
                }
            });
        } else if ("banner".equals(format)) {
            banner = new AdView(owner);
            banner.setAdUnitId("ca-app-pub-3940256099942544/6300978111");
            banner.setAdSize(AdSize.BANNER);
            banner.setAdListener(new AdListener() {
                @Override public void onAdFailedToLoad(LoadAdError error) {
                    if (banner != null) banner.destroy();
                    banner = null;
                    finish(false);
                }
                @Override public void onAdLoaded() {
                    if (!foreground()) { finish(false); return; }
                    dialog = new AlertDialog.Builder(owner).setView(banner).setPositiveButton(android.R.string.ok, null)
                            .setOnDismissListener(d -> {
                                if (banner != null) banner.destroy();
                                banner = null;
                                dialog = null;
                                finish(true);
                            }).show();
                }
            });
            banner.loadAd(ad);
        } else finish(false);
    }

    private final class Result extends FullScreenContentCallback {
        boolean earned;
        @Override public void onAdDismissedFullScreenContent() { finish(earned); }
        @Override public void onAdFailedToShowFullScreenContent(AdError error) { finish(false); }
    }

    private void queryCatalog() {
        if (billing != null) { BillingClient old = billing; billing = null; old.endConnection(); }
        billing = BillingClient.newBuilder(owner)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .setListener((result, purchases) -> {}).build();
        var client = billing;
        int catalogRequest = request;
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingServiceDisconnected() { owner.runOnUiThread(() -> { if (client == billing && request == catalogRequest) finish(false); }); }
            @Override public void onBillingSetupFinished(BillingResult result) {
                if (closed || client != billing || request != catalogRequest) return;
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    owner.runOnUiThread(() -> { if (client == billing && request == catalogRequest) finish(false); });
                    return;
                }
                List<QueryProductDetailsParams.Product> products = new ArrayList<>();
                for (String id : new String[]{"coins_100", "cash_500", "remove_ads"}) {
                    products.add(QueryProductDetailsParams.Product.newBuilder()
                            .setProductType(BillingClient.ProductType.INAPP).setProductId(id).build());
                }
                client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(products).build(),
                    (response, details) -> owner.runOnUiThread(() -> {
                        if (client != billing || request != catalogRequest) return;
                        finish(
                        response.getResponseCode() == BillingClient.BillingResponseCode.OK &&
                        details.getProductDetailsList().size() == products.size());
                    }));
            }
        });
    }

    void close() {
        closed = true;
        web.removeJavascriptInterface("GoogleLab");
        if (billing != null) { BillingClient old = billing; billing = null; old.endConnection(); }
        if (dialog != null) dialog.dismiss();
        if (banner != null) banner.destroy();
        banner = null;
    }
}
