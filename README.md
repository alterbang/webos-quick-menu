# Quick Menu — standalone fork

This fork of [webOS Quick Menu](https://github.com/Luciano-Gert/webos-quick-menu) installs the menu as a separate, visible app. It does **not** replace LG Quick Settings or assign any remote buttons. You can select **Quick Menu** in Magic Mapper and assign it to the button of your choice.

The TV must be rooted with Homebrew Channel. This fork is intended for webOS 26 (11.x); older versions have not been tested with these changes.

## Install

Connect to the TV as root over SSH and run:

```sh
cd /tmp
curl -L https://github.com/alterbang/webos-quick-menu/archive/refs/heads/main.tar.gz | tar xz
cd webos-quick-menu-main
sh install.sh
```

Open **Quick Menu** from the app list, or select `io.github.lucianogert.quickmenu.panel` in Magic Mapper. The app uses a local root bridge to access TV settings; the bridge starts automatically with the TV. No Magic Mapper or LG Input Hook mappings are changed.

In **This menu > Opening screen**, choose whether launches open the quick menu or the full settings panel. The default is the quick menu.

In **This menu > Opening animation**, select **Original** (120 ms slide and fade, the default), **Reduced** (50 ms fade only), or **None** (no animation once the menu is ready).

If the original Quick Menu is already installed, remove it with its own uninstaller before installing this fork. Existing remote mappings are not removed automatically.

## Update or remove

Run the installation command again to update. To remove the panel and its bridge, run:

```sh
sh /var/lib/webos-quick-menu/install.sh remove
```

Removal does not change remote mappings. Remove any mapping you created in Magic Mapper yourself.

## Differences from upstream

This version uses the upstream bridge originally made for older TVs. Live video capture for the Liquid Glass and Frosted themes is unavailable through that bridge. The upstream installer extras (Glasshouse Home, input splash screens and hiding LG's input banner) are not installed. For features and upstream documentation, see the [original project](https://github.com/Luciano-Gert/webos-quick-menu).
