import multiprocessing
import os
import sys
import time

def run_blue():
    os.environ['APP_ENV'] = 'blue'
    os.environ['APP_VERSION'] = '1.0.0'
    os.environ['PORT'] = '8001'
    from app.app import create_app
    from werkzeug.serving import run_simple
    app = create_app()
    run_simple('0.0.0.0', 8001, app, use_reloader=False)

def run_green():
    os.environ['APP_ENV'] = 'green'
    os.environ['APP_VERSION'] = '2.0.0'
    os.environ['PORT'] = '8002'
    from app.app import create_app
    from werkzeug.serving import run_simple
    app = create_app()
    run_simple('0.0.0.0', 8002, app, use_reloader=False)

def run_gateway():
    from gateway import app
    from werkzeug.serving import run_simple
    run_simple('0.0.0.0', 8000, app, use_reloader=False)

if __name__ == '__main__':
    p_blue = multiprocessing.Process(target=run_blue)
    p_green = multiprocessing.Process(target=run_green)
    p_gw = multiprocessing.Process(target=run_gateway)
    
    p_blue.start()
    p_green.start()
    p_gw.start()

    print("Blue Service running on http://localhost:8001")
    print("Green Service running on http://localhost:8002")
    print("Unified Dashboard & Gateway running on http://localhost:8000")

    p_blue.join()
    p_green.join()
    p_gw.join()
