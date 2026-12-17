package com.teke.educacion;

import android.view.WindowManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "KeepAwake")
public class KeepAwakePlugin extends Plugin {
  @PluginMethod
  public void keepAwake(PluginCall call) {
    if (getActivity() == null) {
      call.resolve();
      return;
    }
    getActivity().runOnUiThread(() -> {
      getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      call.resolve();
    });
  }

  @PluginMethod
  public void allowSleep(PluginCall call) {
    if (getActivity() == null) {
      call.resolve();
      return;
    }
    getActivity().runOnUiThread(() -> {
      getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      call.resolve();
    });
  }
}
