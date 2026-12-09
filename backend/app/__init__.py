import os
import re
from flask import Flask, request
from flask_wtf import CSRFProtect
from markupsafe import Markup, escape
from .config import Config

_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

csrf = CSRFProtect()


def create_app(config_object=Config):
    app = Flask(
        __name__,
        template_folder=os.path.join(_root, 'frontend', 'templates'),
        static_folder=os.path.join(_root, 'frontend', 'static'),
    )
    app.url_map.strict_slashes = False
    app.config.from_object(config_object)
    csrf.init_app(app)

    from .content import load_all

    @app.context_processor
    def inject_content():
        return dict(content=load_all())

    @app.context_processor
    def inject_lang():
        # Carries the visitor's language choice across page navigations on
        # the live (dynamically-served) site: the toggle writes a "lang"
        # cookie, and every subsequent page render reads it here so the
        # correct language is already in the raw HTML with no flash. (The
        # static export in build.py has no per-visitor request/cookie to
        # read at build time; base.html's early inline script covers that
        # case client-side via localStorage instead.)
        lang = request.cookies.get('lang', 'en')
        if lang not in ('en', 'ar'):
            lang = 'en'
        return dict(lang=lang, text_dir='rtl' if lang == 'ar' else 'ltr')

    @app.template_filter('emphasis')
    def emphasis_filter(text):
        # Lets dashboard editors highlight a phrase with *asterisks* instead
        # of needing to write HTML — escape first so user input can't inject
        # markup, then turn the (now-escaped-safe) *markers* into <em>.
        escaped = str(escape(text or ''))
        return Markup(re.sub(r'\*(.+?)\*', r'<em>\1</em>', escaped))

    @app.template_global('asset_url')
    def asset_url(filename):
        path = os.path.join(app.static_folder, filename)
        try:
            v = int(os.path.getmtime(path))
        except OSError:
            v = 0
        from flask import url_for
        return '{}?v={}'.format(url_for('static', filename=filename), v)

    from .routes.pages import pages_bp
    app.register_blueprint(pages_bp)

    from .routes.admin import admin_bp
    app.register_blueprint(admin_bp)

    return app
