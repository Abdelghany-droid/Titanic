import pandas as pd
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from Data_Preprocessing import read_data, preprocess,separate_target


def train_titanic_tree():
    train_df, test_df = read_data()

    # Preprocessing
    X,Y=separate_target(train_df,'Survived')
    X = preprocess(X)

    X_train, X_test, Y_train, Y_test = train_test_split(X, Y, test_size=0.3, random_state=42)

    model = DecisionTreeClassifier(criterion='entropy', max_depth=4, random_state=42)

    # --- Step 3: Training ---
    model.fit(X_train, Y_train)

    # --- Step 4: Evaluation ---
    Y_pred = model.predict(X_test)
    accuracy = accuracy_score(Y_test, Y_pred)

    print(f"Validation Accuracy: {accuracy * 100:.2f}%")
    print("\nClassification Report:\n", classification_report(Y_test, Y_pred))

    #Visualization
    plt.figure(figsize=(15, 10))
    plot_tree(model,
              filled=True,
              feature_names=list(X_train.columns),
              class_names=['Not Survived', 'Survived'],
              rounded=True,
              fontsize=10)
    plt.title("Titanic Decision Tree")
    plt.show()


if __name__ == "__main__":
    train_titanic_tree()