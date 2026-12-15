import QtQuick
import Quickshell
import Quickshell.Io
import qs.Commons
import qs.Ui

BarWidget {
  id: root
  moduleName: "io.github.bvisagie.wake-up-pip"
  implicitWidth: button.implicitWidth
  implicitHeight: button.implicitHeight

  Translations {
    id: strings
    directory: decodeURIComponent(Qt.resolvedUrl("i18n").toString())
  }

  function launch(colors) {
    // Match the Game Vibes palette, ignoring unrelated theme settings.
    const palette = {}
    for (const line of colors.split("\n")) {
      const [key, value] = line.split("\t")
      if (key === "mode" && (value === "dark" || value === "light"))
        palette.mode = value
      else if (/^(background|foreground|accent|muted|red|green|yellow|blue|magenta|cyan|orange)$/.test(key) && /^#[0-9a-f]{6}$/i.test(value))
        palette[key] = value
    }
    const page = Qt.resolvedUrl("index.html").toString().replace(/ /g, "%20")
    const url = page + "#host=kids&palette=" + encodeURIComponent(JSON.stringify(palette))
    // Two windows would overwrite each other's progress, so return to an open
    // game. The browser names its window after this folder and page.
    Quickshell.execDetached(["omarchy-launch-or-focus-webapp", "github\\.bvisagie\\.wake-up-pip_index\\.html", url])
  }

  Process {
    id: theme
    command: ["omarchy-theme-color", "--all"]
    stdout: StdioCollector {
      waitForEnd: true
      onStreamFinished: root.launch(text)
    }
  }

  WidgetButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    fixedWidth: vertical ? barSize : Style.bar.iconSlot
    fixedHeight: vertical ? Style.bar.iconSlot : barSize
    hasVisualContent: true
    labelVisible: false
    tooltipText: strings.t("play", "Play %1").arg("Wake Up, Pip!")
    Accessible.role: Accessible.Button
    Accessible.name: tooltipText
    Accessible.onPressAction: triggerPress(Qt.LeftButton)
    pressFeedbackButtons: Qt.LeftButton
    onPressed: function(mouseButton) {
      if (mouseButton === Qt.LeftButton && !theme.running) theme.running = true
    }

    Image {
      anchors.centerIn: parent
      width: Math.min(parent.width, parent.height, Style.space(20))
      height: width
      source: Qt.resolvedUrl("icon.svg")
      sourceSize: Qt.size(width, height)
      scale: button.pressScale
    }
  }
}
