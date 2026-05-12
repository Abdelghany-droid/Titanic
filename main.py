from pathlib import Path

import pandas as pd

from sklearn.preprocessing import LabelEncoder
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.model_selection import cross_val_score

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score



# Read Data (path anchored to this file; works on Windows and any cwd)

BASE_DIR = Path(__file__).resolve().parent
csv_path = BASE_DIR.parent.parent / "Titanic_train - Titanic_train.csv"
if not csv_path.is_file():
    raise FileNotFoundError(
        f"Titanic dataset not found at {csv_path}. "
        "Place 'Titanic_train - Titanic_train.csv' two levels above this script's directory."
    )
df = pd.read_csv(csv_path)



# Drop useless features

df = df.drop(
    ['Cabin', 'Name', 'Ticket', 'PassengerId'],axis=1)


# Features and Target

X = df.drop('Survived', axis=1)
y = df['Survived']



# Train_test_split

X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=0.2,random_state=42)




# Preprocessing (Train)


# Fill Age using train mean
age_mean = X_train['Age'].mean()

X_train['Age'] = X_train['Age'].fillna(age_mean)
X_test['Age'] = X_test['Age'].fillna(age_mean)


# Fill Embarked using train mode
embarked_mode = X_train['Embarked'].mode()[0]

X_train['Embarked'] = X_train['Embarked'].fillna(embarked_mode)

X_test['Embarked'] = X_test['Embarked'].fillna(embarked_mode)


# Encode Sex

le = LabelEncoder()

X_train['Sex'] = le.fit_transform(X_train['Sex'])

X_test['Sex'] = le.transform(X_test['Sex'])



# One-Hot Encode Embarked

X_train = pd.get_dummies(X_train, columns=["Embarked"])
X_test = pd.get_dummies(X_test, columns=["Embarked"])

X_train, X_test = X_train.align(X_test, join="left", axis=1, fill_value=0)

# Feature Scaling

scaler = StandardScaler()

X_train_scaled = scaler.fit_transform(X_train)

X_test_scaled = scaler.transform(X_test)



# Logistic Regression

log_model = LogisticRegression()

log_model.fit(X_train_scaled,y_train)


y_pred = log_model.predict(X_test_scaled)

accuracy = accuracy_score(y_test,y_pred)

print("Accuracy:", accuracy)


final_log_model = LogisticRegression(C=1,max_iter=200)

final_log_model.fit(X_train_scaled,y_train)

y_pred = final_log_model.predict(X_test_scaled)

final_accuracy = accuracy_score(y_test,y_pred)

print("Logistic Regression Accuracy:", final_accuracy)


C_values = [0.01, 0.1, 1, 10]
solvers = ['liblinear', 'lbfgs']

best_acc = 0
best_c = None
best_solver = None

for c in C_values:
    for s in solvers:

        model = LogisticRegression(C=c,solver=s,max_iter=200)
        model.fit(X_train_scaled,y_train)

        y_pred = model.predict(X_test_scaled)

        acc = accuracy_score(y_test,y_pred)

        print("C =", c, "| solver =", s, "| Accuracy =", acc)

        if acc > best_acc:
            best_acc = acc
            best_c = c
            best_solver = s


print("C:", best_c)
print("Solver:", best_solver)
print("Accuracy:", best_acc)




# Final Model

final_log_model = LogisticRegression(C=best_c,solver=best_solver,max_iter=200)

final_log_model.fit(X_train_scaled,y_train)

y_pred = final_log_model.predict(X_test_scaled)

final_accuracy = accuracy_score(y_test,y_pred)

print("final Accuracy:", final_accuracy)



# Cross Validation

scores = cross_val_score(final_log_model,X_train_scaled,y_train,cv=5)

print("Cross Validation Scores:", scores)
print("Average CV Score:", scores.mean())