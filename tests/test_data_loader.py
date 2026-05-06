from src.data_loader import load_and_validate_data
import pandas as pd
import os

def test_data_loader():
    # Setup paths
    train_path = 'data/Titanic_train.csv'
    test_path = 'data/Titanic_test.csv'
    
    # Run your function
    X_train, y_train, X_test = load_and_validate_data(train_path, test_path)
    
    # Assertions to verify requirements
    assert 'Survived' not in X_train.columns, "Target 'Survived' not removed from X_train!"
    assert 'Name' not in X_train.columns, "Irrelevant column 'Name' not removed!"
    assert list(X_train.columns) == list(X_test.columns), "Feature structure mismatch!"
    
    print("ALL TESTS PASSED: The data loader is working correctly.")

if __name__ == "__main__":
    test_data_loader()