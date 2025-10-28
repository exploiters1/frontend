#!/usr/local/bin/python3
import os
secret = int(os.urandom(32).hex(),16)
print(secret)
